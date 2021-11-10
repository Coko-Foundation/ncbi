/* eslint-disable no-async-promise-executor */
/* eslint-disable consistent-return */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable no-restricted-syntax */

const config = require('config')
const unzip = require('unzip-stream')
const { File } = require('@pubsweet/models')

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

      return new Promise(async resolve => {
        const [readableZip] = await this.service.receive(
          `${this.entity.remoteFolderPath}/${this.notification.remoteFiles}`,
        )

        this.files[this.notification.id] = {}
        const unzipParser = unzip.Parse()

        readableZip
          .pipe(unzipParser)
          .on('entry', async stream => {
            const filename = stream.path

            if (stream.type === 'File') {
              this.files[this.notification.id][filename] = FileService.write({
                filename,
                stream,
              })
            } else {
              stream.autodrain()
            }
          })
          .on('close', async () => {
            logger.info(`Unzip stream ${this.notification.id}`)
            await this.categorizeFiles(this.notification.id)
            await this.service.close()
            resolve()
          })
      })
    }
  }

  async categorizeFiles(id) {
    this.filesCategory[id] = {}

    const files = []

    const tempFiles = {}

    for (const [key, value] of Object.entries(this.files[id])) {
      // eslint-disable-next-line no-await-in-loop
      tempFiles[key] = (await value).id
    }

    // eslint-disable-next-line no-plusplus
    for (let i = 0, len = this.packageSchema.length; i < len; i++) {
      files.push({
        // eslint-disable-next-line no-await-in-loop
        [this.packageSchema[i]]: await this[this.packageSchema[i]](tempFiles),
      })
    }

    files.forEach((f, index) => {
      const keys = Object.keys(f)
      this.filesCategory[id][keys[0]] = files[index][keys[0]]
    })
  }

  async UpdateCategory(id, category) {
    return await File.query(this.transaction)
      .patch({
        category,
      })
      .findOne({ id })
      .returning('*')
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

    filenames.forEach(async file => {
      fileStream[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.UpdateCategory(fileStream[filename], 'image'),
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
          await this.UpdateCategory(fileStream[filename], 'support'),
      ),
    )
  }

  async supplement(files) {
    const filenames = Object.keys(files)

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.UpdateCategory(files[filename], 'supplement'),
      ),
    )
  }

  /* eslint-disable class-methods-use-this */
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
