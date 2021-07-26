/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class BookTitleGroup extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'book-title-group'
  }

  content() {
    return `<book-title>${this.data.title}</book-title>`
  }
}

module.exports = BookTitleGroup
