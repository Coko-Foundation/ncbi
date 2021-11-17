/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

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
        this.data.settings.collectionType === 'bookSeries'
          ? 'book-series'
          : 'ncbi-books-collection',
    }
  }

  content() {
    // console.log('COLLECTION')
    // console.log(this.data)

    return `<title-group><title>${this.data.title}</title></title-group>`
  }
}

module.exports = CollectionMeta
