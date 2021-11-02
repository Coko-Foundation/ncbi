/* eslint-disable no-return-await */
const { File } = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')
const BlobManager = require('./blobManager')
const StreamManager = require('./streamManager')

class FileService {
  static async writeByextension({ stream, filename }, filepublishName = null) {
    if (
      filename.includes('.xml') ||
      filename.includes('.bxml') ||
      filename.includes('.txt') ||
      filename.includes('.doc') ||
      filename.includes('.docx')
    ) {
      const streamManager = new StreamManager(filename)
      const modelData = await streamManager.write(stream)
      return modelData
    }

    return await useTransaction(async transaction => {
      const blobManager = new BlobManager({ stream, transaction })

      return await blobManager.write(filename, filepublishName)
    })
  }

  static async writeByCategory(data, category, filepublishName) {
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

    return await useTransaction(async transaction => {
      const blobManager = new BlobManager({ stream, transaction })

      const modelData = await blobManager.write(filename, filepublishName)

      return await File.query(transaction)
        .insert({
          category,
          mimeType: modelData.mimeType,
          name: filename,
          oid: modelData.oid,
          source: Buffer.from(''),
        })
        .returning('*')
    })
  }

  static async read({ stream, oid, transaction, id }) {
    if (!oid && id) {
      const { source } = await File.query().findById(id)
      return Buffer.from(source, 'utf8')
    }

    if (transaction) {
      const blobManager = new BlobManager({ stream, transaction })
      return blobManager.read(oid)
    }

    throw Error('Please provide a transaction.')
  }
}

module.exports = FileService
