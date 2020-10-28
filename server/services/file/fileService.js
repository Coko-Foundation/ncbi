/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const logger = require('@pubsweet/logger')
const { File } = require('@pubsweet/models')
const BookPart = require('../xmlBaseModel/bookPart')
const FileType = require('file-type')

class FileService {
  constructor(data) {
    this.baseModel = new File(data)
  }

  get model() {
    return this.baseModel
  }

  async save() {
    return await this.baseModel.save()
  }

  async update(fields) {
    this.baseModel = Object.assign(this.baseModel, fields)
    return await this.baseModel.save()
  }

  async parseXML() {
    let parsedData = false
    try {
      parsedData = new BookPart(this.model.source)
    } catch (e) {
      logger.error(e)
    }

    return parsedData
  }

  static async getFile(data) {
    const file = await File.query().findOne(data)

    const fileService = new FileService(file)
    return fileService
  }

  static async saveSupplementaryFile(data) {
    const fileServiceSource = new FileService({
      category: 'supplementary',
      fileSize: data.fileSize,
      mimeType: (
        (await FileType.fromBuffer(data.source)) || { mime: 'text/plain' }
      ).mime,
      name: data.filename,
      source: data.source,
    })
    return await fileServiceSource.save()
  }

  static async saveCommentFile(data) {
    const fileServiceSource = new FileService({
      category: 'comment',
      fileSize: data.fileSize,
      mimeType: (
        (await FileType.fromBuffer(data.source)) || { mime: 'text/plain' }
      ).mime,
      name: data.filename,
      source: data.source,
    })
    return await fileServiceSource.save()
  }

  static async saveSourceConvertedFile(data) {
    const fileServiceSource = new FileService({
      category: 'source',
      fileSize: data.fileSize,
      mimeType: (await FileType.fromBuffer(data.source)).mime,
      name: data.filename,
      source: data.source,
    })

    await fileServiceSource.save()

    // const convertedFiles = File.convertedFiles().map(f =>
    //   f.replace(/\.[^/.]+$/, ''),
    // )
    // const fileServiceConverted = new FileService({
    //   category: 'converted',
    //   fileSize: convertedFiles.find(
    //     f => f === data.filename.replace(/\.[^/.]+$/, ''),
    //   )
    //     ? File.readFile(
    //         `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
    //         'convertedxml',
    //       ).fileSize
    //     : 1,
    //   mimeType: await FileType.fromBuffer(
    //     File.readFile(
    //       `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
    //       'convertedxml',
    //     ).file,
    //   ).mime,
    //   name: `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
    //   source: convertedFiles.find(
    //     f => f === data.filename.replace(/\.[^/.]+$/, ''),
    //   )
    //     ? File.readFile(
    //         `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
    //         'convertedxml',
    //       ).file
    //     : data.source,
    // })
    // await fileServiceConverted.save()

    // const supportedFiles = File.supportedFiles(
    //   data.filename.replace(/\.[^/.]+$/, ''),
    // )

    // const supported = await Promise.all(
    //   supportedFiles.map(async supportFile => {
    //     const { fileSize, file } = File.readFile(supportFile, 'supportxml')
    //     const fileServiceSupported = new FileService({
    //       category: 'support',
    //       fileSize,
    //       mimeType: (await FileType.fromBuffer(file)).mime,
    //       name: supportFile,
    //       source: file,
    //     })

    //     return await fileServiceSupported.save()
    //   }),
    // )

    // const imageFiles = File.imageFiles(data.filename.replace(/\.[^/.]+$/, ''))

    // const images = await Promise.all(
    //   imageFiles.map(async imageFile => {
    //     const { fileSize, file } = File.readFile(imageFile, 'images')
    //     const fileServiceImage = new FileService({
    //       category: 'image',
    //       fileSize,
    //       mimeType: (await FileType.fromBuffer(file)).mime,
    //       name: imageFile,
    //       source: file,
    //     })

    //     return await fileServiceImage.save()
    //   }),
    // )

    return {
      // fileServiceConverted,
      // fileServiceImage: images,
      fileServiceSource,
      // fileServiceSupport: supported,
    }
  }
}

module.exports = FileService
