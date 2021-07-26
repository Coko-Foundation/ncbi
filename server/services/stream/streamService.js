/* eslint-disable no-return-await */
/* eslint-disable no-underscore-dangle */
const { Duplex } = require('stream')
const FileTransform = require('./fileTransform')
const ReadableStream = require('./readableStream')

class StreamService {
  constructor(stream) {
    this.stream = stream
  }

  isStream() {
    return (
      this.stream !== null &&
      typeof this.stream === 'object' &&
      typeof this.stream.pipe === 'function'
    )
  }

  isReadable() {
    return (
      this.isStream() &&
      this.stream.readable !== false &&
      typeof this.stream._read === 'function' &&
      typeof this.stream._readableState === 'object'
    )
  }

  static async fileToDatabase(file, options = {}) {
    const { stream, fileSize, filename } = file

    return await new Promise((resolve, reject) => {
      const fileTransform = new FileTransform({
        finish: async data => {
          if (options.finish) {
            options.finish({
              filename,
              fileSize,
              source: data,
            })
          }

          resolve({
            filename,
            fileSize,
            source: data,
          })
        },
      })

      let uploadedSize = 0

      const readable = new ReadableStream(stream, chunk => {
        uploadedSize += chunk.length
        let uploadProgress

        if (fileSize) {
          uploadProgress = Math.floor((uploadedSize * 100) / fileSize)
        } else {
          uploadProgress = uploadedSize
        }

        if (options.uploadProgress) {
          options.uploadProgress(uploadProgress)
        }
      })

      readable.setTransformStream(fileTransform)
    })
  }

  static bufferToStream(sentData) {
    const data = new Duplex()
    data.push(sentData)
    data.push(null)
    return data
  }
}

module.exports = StreamService
