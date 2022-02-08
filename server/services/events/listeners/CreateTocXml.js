/* eslint-disable no-plusplus */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { XmlFactory } = require('../..')
const BookComponent = require('../../../models/bookComponent/bookComponent')
const Book = require('../../../models/book/book')
const FileService = require('../../file/fileService')

const logger = getRawLogger()
class CreateTocXml {
  async handle({ domains, data = [] }) {
    // Prevent updating the toc xml file
    // in case the event is for the toc itself
    if (data.length > 0 && data.every(bc => bc.componentType === 'toc'))
      return false

    for (let i = 0, len = domains.length; i < len; i++) {
      logger.info(`Create Toc for book: ${domains[i]}`)

      const book = await Book.query().findOne({ alias: domains[i] })

      // We just want to load any non-part published book component
      // to check there is at least one, before creating the TOC.
      const divisions = await book.getBookComponentsByDivision({
        statusfilter: ['published'],
        group_chapters_in_parts: book.settings.toc.group_chapters_in_parts,
      })

      // Make sure the book has at least one published component
      const skip = divisions
        .map(div => {
          return this.recursiveCheckForPublishedComponents(div.bookComponents)
        })
        .flat(3)
        .every(s => s === true)

      if (skip === false) {
        logger.info(`Writing Toc for book: ${book.id}`)

        const content = await XmlFactory.createTocXml(book.id)

        const tocComponent = await BookComponent.query().findOne({
          componentType: 'toc',
          bookId: book.id,
        })

        const file = await FileService.write({
          content,
          filename: 'TOC.xml',
          category: 'toc',
        })

        if (tocComponent) {
          await tocComponent.addFile(
            { ...file, bookComponentId: tocComponent.id },
            'converted',
            'loading-preview',
          )
        }
      } else {
        logger.info(`Skipping Toc for book: ${book.id}`)
      }
    }

    return true
  }

  // Returns True if we should skip because there aren't any published components, or false if we shouldn't skip
  // Given we only return published components from the db, we can check if the array is zero length or not
  // but we need to handle "parts" which have containers of components in attribute "secondLevel"
  recursiveCheckForPublishedComponents(bcArray) {
    if (bcArray.length === 0) return true
    return bcArray.map(bc => {
      if (bc.componentType === 'part')
        return this.recursiveCheckForPublishedComponents(bc.secondLevel)
      return false
    })
  }
}

module.exports = CreateTocXml
