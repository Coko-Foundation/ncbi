/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const { transformHTMLToXML } = require('./transform')

// This class is for Collection meta XML inside BOOK PART WRAPPER top level XML
// *not* inside COLLECTION top-level XML

class CollectionMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'collection-meta'
  }

  get attributes() {
    return {
      'collection-type':
        this.data.collectionType === 'bookSeries' &&
        this.context.bookSeriesAdditionalNode !== true
          ? 'book-series'
          : 'ncbi-books-collection',
    }
  }

  content() {
    let collectionId = ''

    if (
      this.data.collectionType === 'funded' ||
      this.context.bookSeriesAdditionalNode === true
    ) {
      collectionId = `<collection-id collection-id-type='pmcid'>${this.data.domain}</collection-id>`
    }

    const issn = this.data.metadata.issn
      ? `<?issn ${this.data.metadata.issn}?>`
      : ''

    const collectionTitle = `<title-group><title>${transformHTMLToXML(
      this.data.title,
    )}</title></title-group>`

    return `${collectionId}${collectionTitle}${issn}`
  }
}

module.exports = CollectionMeta
