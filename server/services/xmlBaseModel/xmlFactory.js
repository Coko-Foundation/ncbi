/* eslint-disable class-methods-use-this */
const cheerio = require('cheerio')
const camelCase = require('lodash/camelCase')
const XmlToc = require('./builder/xmlToc')
const BookService = require('../book/bookService')
const EntityBuilder = require('./builder')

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

  static async createBookMetadata(id) {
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

  static replaceXmlTags(data, replacements) {
    // needs an xml Loader for xmls to manipulate doc
    const xmlObject = cheerio.load(data, { xml: true })

    // eslint-disable-next-line no-restricted-syntax
    for (const [key, value] of Object.entries(replacements)) {
      const selectors = key.split(' ')

      selectors.forEach(selector => {
        if (xmlObject(selector).get().length === 0) {
          const appendTo = key.split(selector)
          const entity = camelCase(selector)
          const xmlEntity = new EntityBuilder[entity]({})
          xmlObject(xmlEntity.build()).appendTo(appendTo[0])
        }
      })

      xmlObject(key).replaceWith(value)
    }

    return xmlObject.html()
  }
}

module.exports = XmlFactory
