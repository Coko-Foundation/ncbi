/* eslint-disable no-return-await */

const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const { LargeObjectManager } = require('pg-large-object')

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const FileType = require('../stream/fileTypeStream')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const logger = getRawLogger()

class FileStore {
  constructor(uploadInput, category, publishName) {
    this.stream = uploadInput.stream
    this.filename = uploadInput.filename
    this.category = category

    this.mime = 'text/plain'
    this.publishName = `${ON_UPLOAD_PROGRESS}.${publishName}`

    this.setupFileTypeDetector()
  }

  async upload() {
    const pubsub = await getPubsub()

    pubsub.publish(this.publishName, {
      uploadConvertFileProgress: {
        file: this.filename,
        percentage: 1,
        status: 'uploading',
        total: 1,
      },
    })

    return await useTransaction(async trx => {
      const connection = await trx.client.acquireConnection()

      const blobManager = new LargeObjectManager({
        pg: connection,
      })

      const bufferSize = 16384

      const [oid, streamFile] = await blobManager.createAndWritableStreamAsync(
        bufferSize,
      )

      // The server has generated an oid
      logger.info(`Creating a large object with the oid: ${oid}`)
      this.stream.pipe(this.fileTypeDetector).resume()

      this.stream.pipe(streamFile)

      return new Promise(resolve => {
        streamFile.on('finish', () => {
          pubsub.publish(this.publishName, {
            uploadConvertFileProgress: {
              file: this.filename,
              percentage: 100,
              status: 'uploaded',
              total: 1,
            },
          })

          resolve({
            oid,
            streamFile: this.stream,
            filename: this.filename,
            mime: this.mime,
          })
        })
      })
    })
  }

  setupFileTypeDetector() {
    this.fileTypeDetector = new FileType()

    this.fileTypeDetector.on('file-type', fileType => {
      if (fileType === null) {
        logger.info(`The mime type of the file could not be determined`)
      } else {
        this.mime = fileType.mime
        logger.info(`"${fileType.mime}" mime type`)
      }
    })
  }
}

module.exports = FileStore
