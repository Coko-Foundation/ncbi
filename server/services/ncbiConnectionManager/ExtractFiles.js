/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const config = require('config')
const Zip = require('adm-zip')
const fs = require('fs')
const { File } = require('@pubsweet/models')
const FileType = require('file-type')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const NcbiService = require('./ncbiService')
const FtpAdapter = require('../ftp/ftpAdapter')

const FTP_WORD_OUTPUT_PATH = '/convert/word/out'

const logger = getRawLogger()

class ExtractFiles {
  constructor(notifications) {
    this.notifications = notifications

    // start ftp for download
    const ftpAdapter = new FtpAdapter(config)
    this.service = new NcbiService(ftpAdapter)

    this.files = {}

    if (!fs.existsSync('/tmp')) {
      fs.mkdirSync('/tmp')
    }
  }

  async start() {
    await this.downLoadFile()
    return this.files
  }

  async downLoadFile() {
    await this.service.connection()

    for (const val of this.notifications) {
      if (val.data.converted_files) {
        logger.kafka(
          `Download file from ftp for parsing: /tmp/${val.data.converted_files} ${val.data.job_id}`,
        )

        await this.service.receive(
          `/tmp/${val.data.converted_files}`,
          `${FTP_WORD_OUTPUT_PATH}/${val.data.converted_files}`,
        )

        logger.kafka(
          `Unzip file : /tmp/${val.data.converted_files} ${val.data.job_id}`,
        )

        await this.unzipFile(
          `/tmp/${val.data.converted_files}`,
          val.data.job_id,
        )

        logger.kafka(
          `Delete file  from tmp folder: /tmp/${val.data.converted_files} ${val.data.job_id}`,
        )

        fs.unlinkSync(`/tmp/${val.data.converted_files}`)
      }
    }

    await this.service.close()
  }

  async unzipFile(file, id) {
    const zip = new Zip(file)
    this.files[id] = {}
    const allFiles = {}

    zip.getEntries().forEach(async entry => {
      const { entryName } = entry
      allFiles[entryName] = zip.readFile(entry)
    })

    this.files[id].convertedFile = await this.getConvertedXmlFile(allFiles)
    this.files[id].supportFiles = await this.getSupportFiles(allFiles)
    this.files[id].imageFiles = await this.getImageFiles(allFiles)
    this.files[id].supplementaryFiles = await this.supplementaryFiles(allFiles)
  }

  async getConvertedXmlFile(files) {
    const fileNames = Object.keys(files)

    const filename = fileNames.find(
      file => file.includes('.xml') && !file.includes('eXtyles'),
    )

    const source = files[filename]
    delete files[filename]

    return await this.fileSave({
      category: 'converted',
      filename,
      source,
    })
  }

  async getSupportFiles(files) {
    const fileNames = Object.keys(files)
    const filenames = fileNames.filter(file => file.includes('eXtyles'))

    const source = {}

    filenames.forEach(file => {
      source[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'support',
            filename,
            source: source[filename],
          }),
      ),
    )
  }

  async getImageFiles(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.toLowerCase().endsWith('.jpg') ||
        file.toLowerCase().endsWith('.jpeg') ||
        file.toLowerCase().endsWith('.png') ||
        file.toLowerCase().endsWith('.gif') ||
        file.toLowerCase().endsWith('.tiff'),
    )

    const source = {}

    filenames.forEach(file => {
      source[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'image',
            filename,
            source: source[filename],
          }),
      ),
    )
  }

  async supplementaryFiles(files) {
    const filenames = Object.keys(files)

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'supplementary',
            filename,
            source: files[filename],
          }),
      ),
    )
  }

  async fileSave(data) {
    const fileService = new File({
      category: data.category,
      fileSize: Buffer.byteLength(data.source),
      mimeType: await FileType.fromBuffer(data.source).mime,
      name: data.filename,
      source: data.source,
    })

    return await fileService.save()
  }
}

module.exports = ExtractFiles
