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
class CreateTocXml {
  async handle({ data: bookComponents }) {
    for (let i = 0, len = bookComponents.length; i < len; i++) {
      logger.info(`Create Toc for book: ${bookComponents[i].bookId}`)

      const source = Buffer.from(
        await XmlFactory.createToc(bookComponents[i].bookId),
      )

      const book = await Book.query().findOne({ id: bookComponents[i].bookId })

      // In the Book, the "fileToc" is NULL if there is no associated TOC xml file
      // ready to be sent.

      const existingFile = await File.query().findOne({ id: book.fileToc })

      if (!existingFile) {
        const file = await File.query().insert({
          category: 'toc',
          mimeType: 'text/xml',
          name: 'TOC.xml',
          source,
        })

        await Book.query()
          .patch({ fileToc: file.id })
          .findOne({ id: bookComponents[i].bookId })
          .debug()
      } else {
        // update the existing File toc record

        await File.query().patch({ source }).findOne({ id: existingFile.id })
      }
    }
  }
}

module.exports = CreateTocXml
