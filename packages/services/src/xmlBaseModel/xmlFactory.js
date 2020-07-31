/* eslint-disable class-methods-use-this */
const XmlToc = require('./builder/xmlToc')
const BookService = require('../book/bookService')

class XmlFactory {
  static async createToc(id) {
    const bookService = await BookService.getBook({
      id,
    })
    const xmlToc = new XmlToc({
      ...bookService.model,
      divisions: await bookService.getBookComponentsByDivision({
        statusfilter: ['pre-published', 'published'],
      }),
    })
    return xmlToc.build()
  }
}

module.exports = XmlFactory
