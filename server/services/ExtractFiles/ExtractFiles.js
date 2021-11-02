/* eslint-disable consistent-return */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const config = require('config')
const path = require('path')
const Zip = require('adm-zip')
const unzip = require('unzip-stream')
const { File } = require('@pubsweet/models')
const FileType = require('file-type')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const NcbiService = require('../ncbiConnectionManager/ncbiService')
const FtpAdapter = require('../ftp/ftpAdapter')
const FileService = require('../file/fileService')

const logger = getRawLogger()

class ExtractFiles {
  constructor(entity, trx) {
    this.entity = entity

    // start ftp for download
    const ftpAdapter = new FtpAdapter(config)
    this.service = new NcbiService(ftpAdapter)

    this.files = {}
    this.filesCategory = {}
    this.notification = this.entity.notification.data
    this.transaction = trx
  }

  async start() {
    await this.downLoadFile()
    return this
  }

  async downLoadFile() {
    await this.service.connection()

    if (this.notification.remoteFiles) {
      logger.info(
        `Download file from ftp for parsing: ${this.entity.remoteFolderPath}/${this.notification.remoteFiles} ${this.notification.id}`,
      )

      const [readableZip] = await this.service.receive(
        `${this.entity.remoteFolderPath}/${this.notification.remoteFiles}`,
      )

      this.files[this.notification.id] = {}

      readableZip.pipe(unzip.Parse()).on('entry', stream => {
        const filename = stream.path

        if (stream.type === 'File') {
          this.files[this.notification.id][
            filename
          ] = FileService.writeByextension({
            filename,
            stream,
          })
        } else {
          stream.autodrain()
        }
      })

      logger.info(`kafka Unzip stream ${this.notification.id}`)
      await this.categorizeFiles(this.notification.id)
    }

    await this.service.close()
  }

  async unzipFile(file) {
    const zip = new Zip(file)
    const allFiles = {}

    zip.getEntries().forEach(async entry => {
      const { entryName, isDirectory } = entry

      if (!isDirectory) {
        allFiles[entryName] = zip.readFile(entry)
      }
    })

    return allFiles
  }

  async categorizeFiles(id) {
    this.filesCategory[id] = {}

    const files = []

    const tempFiles = { ...this.files[id] }

    // eslint-disable-next-line no-plusplus
    for (let i = 0, len = this.packageSchema.length; i < len; i++) {
      files.push({
        [this.packageSchema[i]]: await this[this.packageSchema[i]](tempFiles),
      })
    }

    files.forEach((f, index) => {
      const keys = Object.keys(f)
      this.filesCategory[id][keys[0]] = files[index][keys[0]]
    })
  }

  async fileSave(data) {
    return await File.query(this.transaction).insert({
      category: data.category,
      mimeType:
        ((await FileType.fromBuffer(data.source)) || {}).mime ||
        `application/${path.extname(data.filename).substr(1)}`,
      name: data.filename,
      source: data.source,
    })
  }

  async image(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const filenames = fileNames.filter(
      file =>
        file.toLowerCase().startsWith('__macosx') !== true &&
        (file.toLowerCase().endsWith('.jpg') ||
          file.toLowerCase().endsWith('.jpeg') ||
          file.toLowerCase().endsWith('.png') ||
          file.toLowerCase().endsWith('.gif') ||
          file.toLowerCase().endsWith('.tif') ||
          file.toLowerCase().endsWith('.tiff')),
    )

    const fileStream = {}

    filenames.forEach(file => {
      fileStream[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'image',
            filename,
            ...fileStream[filename],
          }),
      ),
    )
  }

  async support(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.toLowerCase().startsWith('__macosx') !== true &&
        (file.includes('eXtyles') ||
          file.includes('meta.xml') ||
          file.includes('manifest.txt')),
    )

    const fileStream = {}

    filenames.forEach(file => {
      fileStream[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'support',
            filename,
            ...fileStream[filename],
          }),
      ),
    )
  }

  async supplement(files) {
    const filenames = Object.keys(files)

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'supplement',
            filename,
            ...files[filename],
          }),
      ),
    )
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
