/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { File } = require('@pubsweet/models')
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

  static async getFile(data) {
    const file = await File.query().findOne(data)

    const fileService = new FileService(file)
    return fileService
  }

  static async saveSupplementaryFile(data) {
    const fileServiceSource = new FileService({
      category: 'supplement',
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

  static async saveIsssueFile(data) {
    const fileServiceSource = new FileService({
      category: 'issue',
      fileSize: data.fileSize,
      mimeType: (
        (await FileType.fromBuffer(data.source)) || { mime: 'text/plain' }
      ).mime,
      name: data.filename,
      source: data.source,
    })

    return await fileServiceSource.save()
  }
}

module.exports = FileService
