/* eslint-disable no-plusplus */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { File } = require('@pubsweet/models')
const { XmlFactory } = require('../..')
const Book = require('../../../models/book/book')
const FileService = require('../../file/fileService')

const logger = getRawLogger()
class CreateTocXml {
  async handle({ data: bookComponents }) {
    for (let i = 0, len = bookComponents.length; i < len; i++) {
      logger.info(`Create Toc for book: ${bookComponents[i].bookId}`)

      const content = await XmlFactory.createToc(bookComponents[i].bookId)

      const book = await Book.query().findOne({ id: bookComponents[i].bookId })

      // In the Book, the "fileToc" is NULL if there is no associated TOC xml file
      // ready to be sent.

      const existingFile = await File.query().findOne({ id: book.fileToc })

      if (!existingFile) {
        const file = await FileService.write({
          content,
          filename: 'TOC.xml',
          category: 'toc',
        })

        await Book.query().patch({ fileToc: file.id }).findOne({ id: book.id })
      } else {
        // update the existing File toc record
        await FileService.update(existingFile.id, { content })
      }
    }
  }
}

module.exports = CreateTocXml
