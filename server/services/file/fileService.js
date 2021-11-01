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

  static read({ stream, oid, transaction, id }) {
    if (!oid && id) return File.query().findById(id)

    if (transaction) {
      const blobManager = new BlobManager({ stream, transaction })
      return blobManager.read(oid)
    }

    throw Error('Please provide a transaction.')
  }
}

module.exports = FileService
