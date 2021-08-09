/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const { File } = require('@pubsweet/models')
const FileType = require('file-type')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { XmlFactory } = require('../..')
const Book = require('../../../models/book/book')

const logger = getRawLogger()
class CreatePreview {
  async handle({ bookComponent }) {
    logger.info(`Create Toc for book: ${bookComponent.bookId}`)
    const source = await XmlFactory.createToc(bookComponent.bookId)

    const file = await File.query().insert({
      category: 'toc',
      fileSize: Buffer.byteLength(source),
      mimeType: ((await FileType.fromBuffer(source)) || { mime: 'text/plain' })
        .mime,
      name: 'toc.xml',
      source,
    })

    await Book.query()
      .patch({ fileToc: file.id })
      .findOne({ id: bookComponent.bookId })
  }
}

module.exports = CreatePreview
