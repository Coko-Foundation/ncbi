/* eslint-disable class-methods-use-this */
const cheerio = require('cheerio')
const { Book, Collection, File } = require('@pubsweet/models')
const XmlToc = require('./builder/xmlToc')
const XmlCollection = require('./builder/xmlCollection')
const SaxParser = require('./saxParser')
const BookMeta = require('./builder/bookMeta')

class XmlFactory {
  static async createTocXml(id) {
    const book = await Book.query().findOne({ id })
    const bookWithAppliedValues = await book.getBookWithAppliedCollectionValues()

    const divisions = await book.getBookComponentsByDivision({
      statusfilter: ['published'],
      group_chapters_in_parts: book.settings.toc.group_chapters_in_parts,
    })

    const xmlToc = new XmlToc(
      {
        ...bookWithAppliedValues,
        divisions,
        collection: await Collection.query().findOne({ id: book.collectionId }),
        abstractGraphic: await File.query().findOne({ id: book.fileAbstract }),
      },
      // Start with minimal context -- context is for processing flags, different from Object data
      {
        pubID: '-//NLM//DTD BITS Book Interchange DTD v2.0 20151225//EN',
        sysID: 'BITS-book2.dtd',
      },
    )

    const tocXml = xmlToc.build()

    const tocObject = cheerio.load(tocXml, {
      xmlMode: true,
      decodeEntities: false,
      xml: {
        decodeEntities: false,
      },
    })

    tocObject('*').find('xref').remove()

    return tocObject.html()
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

    bookMeta.setProcessingInstructions(content) // setting the processing instructions here as the we are loosing them later when we parse the content.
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

  static xmlToModel(content, Model, options = {}, parseOptions = {}) {
    const bytesToSize = bytes => {
      if (bytes === 0) return 'n/a'
      const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)), 10)
      if (i === 0) return bytes
      return (bytes / 1024 ** i).toFixed(1)
    }

    let parser = null

    if (
      bytesToSize(Buffer.byteLength(content)) > 5 ||
      parseOptions.forceStream === true
    ) {
      const model = new Model(null, options)
      parser = new SaxParser(content, model)

      return parser.getData()
    }

    return new Model(content, options)
  }
}

module.exports = XmlFactory
