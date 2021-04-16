/* eslint-disable consistent-return */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const config = require('config')
const stream = require('stream')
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
    this.filesCategory = {}

    if (!fs.existsSync('/tmp')) {
      fs.mkdirSync('/tmp')
    }
  }

  async start() {
    await this.downLoadFile()
    return this
  }

  async downLoadFile() {
    await this.service.connection()

    for (const val of this.entity.notifications) {
      if (val.data.remoteFiles) {
        const filename = path.basename(val.data.remoteFiles)

        logger.kafka(
          `Download file from ftp for parsing: ${this.entity.remoteFolderPath}/${val.data.remoteFiles} ${val.data.id}`,
        )

        const a = []
        const lowCaseTransform = await new stream.Transform()

        // eslint-disable-next-line no-underscore-dangle
        lowCaseTransform._transform = async (fileChunk, encoding, callback) => {
          a.push(Buffer.from(fileChunk))
          callback()
        }

        await this.service.receive(
          lowCaseTransform,
          `${this.entity.remoteFolderPath}/${val.data.remoteFiles}`,
        )

        lowCaseTransform.pipe(process.stdout)

        logger.kafka(`Unzip file : /tmp/${filename} ${val.data.id}`)

        // console.log(readStream, 'unzip it')
        this.files[val.data.id] = await this.unzipFile(Buffer.concat(a))

        console.log(this.files[val.data.id], 'unzipping file')
        // logger.kafka(
        //   `Delete file  from tmp folder: /tmp/${filename} ${val.data.id}`,
        // )

        // fs.unlinkSync(`/tmp/${filename}`)

        await this.categorizeFiles(val.data.id)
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

  async categorizeFiles(id) {
    this.filesCategory[id] = {}

    const files = await Promise.all(
      this.packageSchema.map(async name => {
        const tempFiles = { ...this.files[id] }

        const obj = {
          [name]: await this[name](tempFiles),
        }

        return obj
      }),
    )

    files.forEach((f, index) => {
      const keys = Object.keys(f)
      this.filesCategory[id][keys[0]] = files[index][keys[0]]
    })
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

  async image(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.toLowerCase().endsWith('.jpg') ||
        file.toLowerCase().endsWith('.jpeg') ||
        file.toLowerCase().endsWith('.png') ||
        file.toLowerCase().endsWith('.gif') ||
        file.toLowerCase().endsWith('.tif') ||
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

  async support(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.includes('eXtyles') ||
        file.includes('meta.xml') ||
        file.includes('manifest.txt'),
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
            category: 'support',
            filename,
            source: source[filename],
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
            source: files[filename],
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
