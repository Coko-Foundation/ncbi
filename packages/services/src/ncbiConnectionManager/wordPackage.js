/* eslint-disable standard/no-callback-literal */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-return-await */
const NcbiService = require('./ncbiService')
const StreamService = require('../stream/streamService')
const FtpAdapter = require('./ftpAdapter')
const config = require('config')
const moment = require('moment')
const Zip = require('adm-zip')
const crypto = require('crypto')

const {
  model: NcbiNotificationMessage,
} = require('ncbi-data-model/src/ncbiNotificationMessage')

const TIMEOUT = 720
const USER = 'coko'
const USER_EMAIL = 'jkopanas@gmail.com'
const FTP_WORD_INPUT_PATH = '/convert/word/in'

class WordPackage {
  constructor(fileModel, options = {}) {
    this.file = fileModel

    // Set Options for the Word Conversion
    this.job_id = crypto.randomBytes(3).toString('hex')
    this.timeout = options.timeout || TIMEOUT
    this.citation_type = options.citation_type || 0
    this.user_name = USER
    this.recipients = { failure: [USER_EMAIL], success: [USER_EMAIL] }
    this.domain = options.domain || 'cokotestword3'
    this.bookComponentId = null
  }

  zipFile() {
    const zipper = new Zip()
    zipper.addFile(this.file.name, this.file.source)
    return zipper.toBuffer()
  }

  metafileJSON(name) {
    const data = {
      citation_type: this.citation_type,
      domain: this.domain,
      job_id: this.job_id,
      notification_recipients: this.recipients,
      package: `${name}.zip`,
      target_server: 'dev',
      timeout: this.timeout,
      user_name: this.user_name,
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
    const name = `${this.domain}.${this.file.name}.${
      this.job_id
    }.${moment().format('YYYY_MM_DD-hh_mm_ss')}`
    const metadataFile = this.metafileJSON(name)
    const zippedFile = this.zipFile()

    return { metadataFile, name, zippedFile }
  }

  static async *sendforConversion(files, options = {}) {
    // Create FTP Adapter to sent Files
    const ftpAdapter = new FtpAdapter(config)
    this.service = new NcbiService(ftpAdapter)

    await this.service.connection()

    const wordPackages = await Promise.all(
      files.map(async file => {
        const wordPackage = new WordPackage(await file, options)
        return wordPackage
      }),
    )

    const dataForSend = wordPackages.map(wordPackage => {
      const { metadataFile, name, zippedFile } = wordPackage.createFiles()

      let data = StreamService.bufferToStream(metadataFile)

      const json = { data, name: `${FTP_WORD_INPUT_PATH}/${name}.json` }

      data = StreamService.bufferToStream(zippedFile)
      const zip = { data, name: `${FTP_WORD_INPUT_PATH}/${name}.zip` }
      return [json, zip, { wordPackage }]
    })

    for (const val of dataForSend) {
      try {
        const jobQueue = new NcbiNotificationMessage({
          jobId: val[2].wordPackage.job_id,
        })
        const savedJobQueue = await jobQueue.save()
        await this.service.send(val[0].data, val[0].name)
        const uploaded = await this.service.send(val[1].data, val[1].name)

        if (uploaded) {
          yield val[2].wordPackage
        }
        await NcbiNotificationMessage.query()
          .patch({
            bookComponentId: val[2].wordPackage.bookComponentId,
            uploaded: true,
          })
          .findOne({
            id: savedJobQueue.id,
          })
      } catch (e) {
        yield { error: `There was an error sending files to ncbi : ${e}` }
      }
    }

    this.service.close()
  }
}

module.exports = WordPackage
