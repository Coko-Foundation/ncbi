const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const FileType = require('file-type')
const concat = require('concat-stream')
const path = require('path')

const { ON_UPLOAD_PROGRESS } = asyncIterators

class StreamManager {
  constructor(filename, filepublishName = null) {
    this.publishName = filepublishName
    this.filename = filename
  }

  async write(stream) {
    const pubsub = await getPubsub()

    if (this.publishName) {
      pubsub.publish(
        `${ON_UPLOAD_PROGRESS}.${this.filename}.${this.publishName}`,
        {
          uploadConvertFileProgress: {
            file: this.filename,
            percentage: 1,
            status: 'uploading',
            total: 1,
          },
        },
      )
    }

    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async resolve => {
      stream.pipe(
        concat(async sourceBuffer => {
          resolve({
            mimeType:
              ((await FileType.fromBuffer(sourceBuffer)) || {}).mime ||
              `application/${path.extname(this.filename).substr(1)}`,
            source: sourceBuffer,
          })

          if (this.publishName) {
            pubsub.publish(
              `${ON_UPLOAD_PROGRESS}.${this.filename}.${this.publishName}`,
              {
                uploadConvertFileProgress: {
                  file: this.filename,
                  percentage: 100,
                  status: 'uploaded',
                  total: 1,
                },
              },
            )
          }
        }),
      )
    })
  }
}

module.exports = StreamManager
