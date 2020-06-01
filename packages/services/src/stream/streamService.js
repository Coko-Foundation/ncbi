/* eslint-disable no-underscore-dangle */
const FileTransform = require('./fileTransform')
const ReadableStream = require('./readableStream')
const { Duplex } = require('stream')

const { model: File } = require('ncbi-data-model/src/file')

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

  static async fileToDatabase(file, options) {
    const { stream, fileSize, filename } = file

    const source = await new Promise((resolve, reject) => {
      const fileTransform = new FileTransform({
        finish: async data => {
          if (options.finish) {
            options.finish(data)
          }
          resolve(data)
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

        options.uploadProgress(uploadProgress)
      })
      readable.setTransformStream(fileTransform)
    })

    const fileModel = new File({ fileSize, name: filename, source })
    const fileSaved = await fileModel.save()
    return fileSaved
  }

  static bufferToStream(sentData) {
    const data = new Duplex()
    data.push(sentData)
    data.push(null)
    return data
  }
}

module.exports = StreamService
