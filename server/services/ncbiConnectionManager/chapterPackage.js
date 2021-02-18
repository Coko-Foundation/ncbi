/* eslint-disable guard-for-in */
/* eslint-disable standard/no-callback-literal */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-return-await */
const config = require('config')
const moment = require('moment')
const Zip = require('adm-zip')

const {
  logger: { getRawLogger },
} = require('@coko/server')

// const fs = require('fs')
const crypto = require('crypto')
const { NcbiNotificationMessage } = require('@pubsweet/models')
const FtpAdapter = require('../ftp/ftpAdapter')
const StreamService = require('../stream/streamService')
const NcbiService = require('./ncbiService')

const USER_EMAIL = 'jkopanas@gmail.com'
const FTP_WORD_INPUT_PATH = '/ingest/chapter'
const logger = getRawLogger()

class ChapterPackage {
  constructor(fileModel, options = {}) {
    this.file = fileModel
    // Set Options for the Word Conversion
    this.chapter = fileModel[0].chapter
    this.package_id = crypto.randomBytes(3).toString('hex')
    this.version = fileModel[0].versionName
    this.release = false
    this.target_database = 'dev'
    this.recipients = { failure: [USER_EMAIL], success: [USER_EMAIL] }
    this.domain = options.domain || 'cokotestword3'
    this.bookComponentId = null
  }

  zipFile() {
    const zipper = new Zip()

    for (const f in this.file) {
      logger.kafka(`create Zip File: ${this.file[f].name}`)
      zipper.addFile(this.file[f].name, this.file[f].source)
    }

    return zipper.toBuffer()
  }

  metafileJSON(name) {
    const data = {
      chapter: this.chapter,
      domain: this.domain,
      notification_recipients: this.recipients,
      package: `${name}.zip`,
      package_id: this.package_id,
      release: this.release,
      target_database: this.target_database,
      version: this.version,
      xml_file: this.xml_file,
    }

    return JSON.stringify(data)
  }

  setRecipients(value, state = 'success') {
    if (Array.isArray(value)) {
      this.recipients[state] = this.recipients[state].concat(value)
    }

    this.recipients[state].push(value)
  }

  createFiles() {
    const file = this.file.find(f => f.category === 'converted')
    this.xml_file = file.name

    const name = `${this.domain}.${file.name.replace(/\.[^/.]+$/, '')}.${
      file.versionName
    }.${this.package_id}.${moment().format('YYYY_MM_DD-hh_mm_ss')}`

    const metadataFile = this.metafileJSON(name)
    const zippedFile = this.zipFile()
    return { metadataFile, name, zippedFile }
  }

  static async *sendforConversion(files, options = {}) {
    // Create FTP Adapter to sent Files
    const ftpAdapter = new FtpAdapter(config)
    this.service = new NcbiService(ftpAdapter)

    await this.service.connection()

    const chapterPackages = await Promise.all(
      files.map(async file => {
        const chapterPackage = new ChapterPackage(await file, options)
        return chapterPackage
      }),
    )

    const dataForSend = chapterPackages.map(chapterPackage => {
      const { metadataFile, name, zippedFile } = chapterPackage.createFiles()

      let data = StreamService.bufferToStream(metadataFile)

      const json = { data, name: `${FTP_WORD_INPUT_PATH}/${name}.json` }

      data = StreamService.bufferToStream(zippedFile)
      const zip = { data, name: `${FTP_WORD_INPUT_PATH}/${name}.zip` }
      return [json, zip, { chapterPackage }]
    })

    for (const val of dataForSend) {
      try {
        const jobQueue = new NcbiNotificationMessage({
          jobId: val[2].chapterPackage.package_id,
        })

        const savedJobQueue = await jobQueue.save()

        logger.kafka(`send Package to ftp: ${val[0].name}`)

        await this.service.send(val[0].data, val[0].name)

        logger.kafka(`send Package to ftp: ${val[1].name}`)
        const uploaded = await this.service.send(val[1].data, val[1].name)

        if (uploaded) {
          yield val[2].chapterPackage
        }

        await NcbiNotificationMessage.query()
          .patch({
            bookComponentId: val[2].chapterPackage.bookComponentId,
            uploaded: true,
          })
          .findOne({
            id: savedJobQueue.id,
          })
      } catch (e) {
        yield { error: `There was an error sending files to ncbi : ${e}` }
      }
    }

    await this.service.close()
  }
}

module.exports = ChapterPackage
