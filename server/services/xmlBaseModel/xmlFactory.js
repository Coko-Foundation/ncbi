/* eslint-disable class-methods-use-this */
const cheerio = require('cheerio')
const camelCase = require('lodash/camelCase')
const { Book } = require('@pubsweet/models')
const XmlToc = require('./builder/xmlToc')
const EntityBuilder = require('./builder')

class XmlFactory {
  static async createToc(id) {
    const book = await Book.query()
      .joinEager('collection')
      .findOne({ 'books.id': id })

    const xmlToc = new XmlToc({
      ...book,
      divisions: await book.getBookComponentsByDivision({
        statusfilter: ['published'],
        group_chapters_in_parts: book.settings.toc.group_chapters_in_parts,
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

          if (EntityBuilder[entity]) {
            const xmlEntity = new EntityBuilder[entity]({})
            xmlObject(xmlEntity.build()).appendTo(appendTo[0])
          }
        }
      })

      xmlObject(key).replaceWith(value)
    }

    return xmlObject.html()
  }
}

module.exports = XmlFactory
