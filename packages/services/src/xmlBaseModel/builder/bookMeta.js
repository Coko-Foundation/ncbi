/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const ContribGroup = require('./contribGroup')
const BookTitleGroup = require('./bookTitleGroup')
const PubDate = require('./pubDate')
const Publisher = require('./publisher')

class BookMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'book-meta'
  }

  get children() {
    const contribGroup = new ContribGroup({
      author: this.data.metadata.author || [],
      editor: this.data.metadata.editor || [],
    })

    const bookTitleGroup = new BookTitleGroup(this.data)
    const pubDate = new PubDate({ date: this.data.metadata.pub_date })
    const publisher = new Publisher(this.data.metadata)
    return [bookTitleGroup, contribGroup, pubDate, publisher]
  }

  contentHook(content) {
    return `<book-id book-id-type="pmc-domain-name">${
      this.data.metadata.book_id
    }</book-id>${content.join('')}`
  }
}

module.exports = BookMeta
