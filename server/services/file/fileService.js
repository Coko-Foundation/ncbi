/* eslint-disable no-return-await */
const { File } = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')
const BlobManager = require('./blobManager')
const StreamManager = require('./streamManager')

class FileService {
  static async write(data, category, filepublishName) {
    const { stream, filename } = data

    if (category === 'source' || category === 'converted') {
      const streamManager = new StreamManager(filename, filepublishName)
      const modelData = await streamManager.write(stream)
      return await File.query()
        .insert({
          category,
          mimeType: modelData.mimeType,
          name: filename,
          oid: null,
          source: modelData.source,
        })
        .returning('*')
    }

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
