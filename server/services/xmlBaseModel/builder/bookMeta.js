/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class BookMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'book-meta'
  }

  content() {
    return `<book-id book-id-type="pmc-domain-name">${this.data.metadata.book_id}</book-id>`
  }
}

module.exports = BookMeta
