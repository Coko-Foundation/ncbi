/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { File } = require('@pubsweet/models')
const FileType = require('file-type')

const { useTransaction } = require('@coko/server')
const BlobManager = require('./blobManager')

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

  static async saveCommentFile(data) {
    const fileServiceSource = new FileService({
      category: 'comment',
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
      mimeType: (
        (await FileType.fromBuffer(data.source)) || { mime: 'text/plain' }
      ).mime,
      name: data.filename,
      source: data.source,
    })

    return await fileServiceSource.save()
  }

  static async write(data, category, filepublishName) {
    const { stream, filename } = data

    return await useTransaction(async trx => {
      const blobManager = new BlobManager(stream, trx)
      const modelData = await blobManager.write(filename, filepublishName)

      return await File.query(trx)
        .insert({
          category,
          mimeType: modelData.mime,
          name: filename,
          oid: modelData.oid,
          source: Buffer.from(''),
        })
        .returning('*')
    })
  }

  static async read(stream, oid) {
    await useTransaction(async trx => {
      const blobManager = new BlobManager(stream, trx)
      await blobManager.read(oid)
    })
  }
}

module.exports = FileService
