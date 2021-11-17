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
    // console.log(this.data)

    let collectionId = ''

    if (this.data.settings.collectionType === 'funded') {
      collectionId = `<collection-id collection-id-type='pmcid'>${this.data.domain}</collection-id>`
    }

    const collectionTitle = `<title-group><title>${this.data.title}</title></title-group>`

    return `${collectionId}${collectionTitle}`
  }
}

module.exports = CollectionMeta
