/* eslint-disable no-plusplus */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const { File } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { XmlFactory } = require('../..')
const Book = require('../../../models/book/book')

const logger = getRawLogger()
class CreatePreview {
  async handle({ data: bookComponents }) {
    for (let i = 0, len = bookComponents.length; i < len; i++) {
      logger.info(`Create Toc for book: ${bookComponents[i].bookId}`)

      const source = Buffer.from(
        await XmlFactory.createToc(bookComponents[i].bookId),
      )

      const file = await File.query().insert({
        category: 'toc',
        fileSize: Buffer.byteLength(source),
        mimeType: 'text/xml',
        name: 'toc.xml',
        source,
      })

      await Book.query()
        .patch({ fileToc: file.id })
        .findOne({ id: bookComponents[i].bookId })
        .debug()
    }
  }
}

module.exports = CreatePreview
