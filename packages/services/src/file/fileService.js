/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: File } = require('ncbi-data-model/src/file')

class FileService {
  static async saveSourceConvertedFile(data) {
    const fileModelSource = new File({
      category: 'source',
      fileSize: data.fileSize,
      name: data.filename,
      source: data.source,
    })
    const fileSourceSaved = await fileModelSource.save()

    const convertedFiles = File.convertedFiles().map(f =>
      f.replace(/\.[^/.]+$/, ''),
    )
    const fileModelConverted = new File({
      category: 'converted',
      fileSize: convertedFiles.find(
        f => f === data.filename.replace(/\.[^/.]+$/, ''),
      )
        ? File.readConvertedFile(
            `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
          ).fileSize
        : 1,
      name: `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
      source: convertedFiles.find(
        f => f === data.filename.replace(/\.[^/.]+$/, ''),
      )
        ? File.readConvertedFile(
            `${data.filename.replace(/\.[^/.]+$/, '')}.xml`,
          ).file
        : data,
    })
    const fileConvertedSaved = await fileModelConverted.save()
    return {
      fileConvertedSaved,
      fileSourceSaved,
    }
  }
}

module.exports = FileService
