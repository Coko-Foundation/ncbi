/* eslint-disable class-methods-use-this */
const cheerio = require('cheerio')
const camelCase = require('lodash/camelCase')
const { Book, Collection, File } = require('@pubsweet/models')
const XmlToc = require('./builder/xmlToc')
const XmlCollection = require('./builder/xmlCollection')
const EntityBuilder = require('./builder')
const BookMeta = require('./builder/bookMeta')

class XmlFactory {
  static async createTocXml(id) {
    const book = await Book.query().findOne({ id })
    const bookWithAppliedValues = await book.getBookWithAppliedCollectionValues()

    const xmlToc = new XmlToc(
      {
        ...bookWithAppliedValues,
        divisions: await book.getBookComponentsByDivision({
          statusfilter: ['published'],
          group_chapters_in_parts: book.settings.toc.group_chapters_in_parts,
        }),
        collection: await Collection.query().findOne({ id: book.collectionId }),
        abstractGraphic: await File.query().findOne({ id: book.fileAbstract }),
      },
      // Start with minimal context -- context is for processing flags, different from Object data
      {
        pubID: '-//NLM//DTD BITS Book Interchange DTD v2.0 20151225//EN',
        sysID: 'BITS-book2.dtd',
      },
    )

    return xmlToc.build()
  }

  static async createCollectionXml(collection) {
    const xmlCollection = new XmlCollection(
      collection,
      // Start with minimal context -- context is for processing flags, different from Object data
      {
        sysID: 'bookcollection.dtd',
      },
    )

    return xmlCollection.build()
  }

  static async addMetadataCollectionToBook(book, content) {
    const bookMeta = new BookMeta(
      {
        ...book,
        abstractGraphic: await File.query().findOne({ id: book.fileAbstract }),
        collection: await Collection.query().findOne({ id: book.collectionId }),
      },
      { isCollection: false },
    )

    const bookMetaXml = bookMeta.build()

    const tocXml = await XmlFactory.createTocXml(book.id)

    const tocObject = cheerio.load(tocXml, {
      xmlMode: true,
      decodeEntities: false,
      xml: {
        decodeEntities: false,
      },
    })

    const collectionMeta = []

    tocObject('*')
      .find('collection-meta')
      .each((i, elem) => {
        collectionMeta[i] = `<collection-meta collection-type="${
          elem.attribs['collection-type']
        }">${tocObject(elem).html()}</collection-meta>`
      })

    const collectionMetaXml = collectionMeta.join('')

    const dataContent = cheerio.load(content, {
      xmlMode: true,
      decodeEntities: false,
      xml: {
        decodeEntities: false,
      },
    })

    dataContent('book-part-wrapper book-meta').remove()
    dataContent('book-part-wrapper collection-meta').remove()

    dataContent(bookMetaXml).prependTo('book-part-wrapper')
    dataContent(collectionMetaXml).prependTo('book-part-wrapper')

    return dataContent.html()
  }

  static replaceXmlTags(data, replacements, removeContribGroup) {
    // needs an xml Loader for xmls to manipulate doc
    const xmlObject = cheerio.load(data, { xml: true })

    if (removeContribGroup) {
      // There could be mulitple contrib-group tags, which
      // will end up all having the same contrib entries, unless
      // we remove them all
      xmlObject('book-part-meta contrib-group').remove()
    }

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

  static async checkHideInTOC(content) {
    //
    // find a <?hideTOC ?> PI

    const dataContent = cheerio.load(content, {
      xmlMode: true,
      decodeEntities: false,
      xml: {
        decodeEntities: false,
      },
    })

    // https://gitlab.coko.foundation/ncbi/ncbi/-/wikis/Workflows/Word-source-books#placement-in-frontbodyback
    // https://jats.nlm.nih.gov/extensions/bits/tag-library/2.0/element/book-part-wrapper.html
    const hideInTOCLocations = [
      'book-app',
      'book-part',
      'front-matter-part',
      'preface',
      'forward',
      'dedication',
    ]

    const foundValues = hideInTOCLocations.map(location => {
      let foundHideInTOC = false

      if (
        dataContent(location).get(0) &&
        dataContent(location).get(0).children
      ) {
        dataContent(location)
          .get(0)
          // eslint-disable-next-line array-callback-return
          .children.map(c => {
            if (c.type === 'directive' && c.name === '?hideTOC?') {
              foundHideInTOC = true
            }
          })
      }

      return foundHideInTOC
    })

    return foundValues.some(v => v === true)
  }
}

module.exports = XmlFactory
