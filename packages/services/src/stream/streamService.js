/* eslint-disable no-return-await */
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

    return await new Promise((resolve, reject) => {
      const fileTransform = new FileTransform({
        finish: async data => {
          const fileModelSource = new File({
            category: 'source',
            fileSize,
            name: filename,
            source: data,
          })
          const fileSourceSaved = await fileModelSource.save()

          const convertedFiles = File.convertedFiles().map(f =>
            f.replace(/\.[^/.]+$/, ''),
          )
          const fileModelConverted = new File({
            category: 'converted',
            fileSize: convertedFiles.find(
              f => f === filename.replace(/\.[^/.]+$/, ''),
            )
              ? File.readConvertedFile(
                  `${filename.replace(/\.[^/.]+$/, '')}.xml`,
                ).fileSize
              : 1,
            name: `${filename.replace(/\.[^/.]+$/, '')}.xml`,
            source: convertedFiles.find(
              f => f === filename.replace(/\.[^/.]+$/, ''),
            )
              ? File.readConvertedFile(
                  `${filename.replace(/\.[^/.]+$/, '')}.xml`,
                ).file
              : data,
          })
          const fileConvertedSaved = await fileModelConverted.save()
          if (options.finish) {
            options.finish({
              converted: fileConvertedSaved,
              source: fileSourceSaved,
            })
          }
          resolve({
            converted: fileConvertedSaved,
            source: fileSourceSaved,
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

        options.uploadProgress(uploadProgress)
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
