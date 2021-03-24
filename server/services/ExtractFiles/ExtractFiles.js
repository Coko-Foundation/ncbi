/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const config = require('config')
const path = require('path')
const Zip = require('adm-zip')
const fs = require('fs')
const { File } = require('@pubsweet/models')
const FileType = require('file-type')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const NcbiService = require('../ncbiConnectionManager/ncbiService')
const FtpAdapter = require('../ftp/ftpAdapter')

const logger = getRawLogger()

class ExtractFiles {
  constructor(entity) {
    this.entity = entity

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

    for (const val of this.entity.notifications) {
      if (val.data.remoteFiles) {
        const filename = path.basename(val.data.remoteFiles)

        logger.kafka(
          `Download file from ftp for parsing: ${this.entity.remoteFolderPath}/${val.data.remoteFiles} ${val.data.id}`,
        )

        await this.service.receive(
          `/tmp/${filename}`,
          `${this.entity.remoteFolderPath}/${val.data.remoteFiles}`,
        )

        logger.kafka(`Unzip file : /tmp/${filename} ${val.data.id}`)

        const files = await this.unzipFile(`/tmp/${filename}`)

        logger.kafka(
          `Delete file  from tmp folder: /tmp/${filename} ${val.data.id}`,
        )

        await this.categorizeFiles(files, val.data.id)
        fs.unlinkSync(`/tmp/${filename}`)
      }
    }

    await this.service.close()
  }

  async unzipFile(file) {
    const zip = new Zip(file)
    const allFiles = {}

    zip.getEntries().forEach(async entry => {
      const { entryName } = entry
      allFiles[entryName] = zip.readFile(entry)
    })

    return allFiles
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

  getLineBreakChar(string) {
    const indexOfLF = string.indexOf('\n', 1) // No need to check first-character

    if (indexOfLF === -1) {
      if (string.indexOf('\r') !== -1) return '\r'

      return '\n'
    }

    if (string[indexOfLF - 1] === '\r') return '\r\n'

    return '\n'
  }
}

module.exports = ExtractFiles
