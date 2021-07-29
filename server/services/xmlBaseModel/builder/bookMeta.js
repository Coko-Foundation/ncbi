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
    let contribGroup = ''
    let bookTitleGroup = ''
    let pubDate = ''
    let publisher = ''

    if (
      this.data.metadata &&
      this.data.metadata.author &&
      this.hasAuthors(this.data.metadata.author)
    ) {
      contribGroup = new ContribGroup({
        author: this.data.metadata.author,
        editor: this.data.metadata.editor,
      })
    }

    if (this.data.title) {
      bookTitleGroup = new BookTitleGroup(this.data)
    }

    if (this.data.metadata && this.data.metadata.pub_date !== '') {
      pubDate = new PubDate({
        date: this.data.metadata.pub_date,
        format: this.data.settings.formatPublicationDate,
      })
    }

    if (
      this.data.metadata &&
      (this.data.metadata.pub_loc !== '' || this.data.metadata.pub_name !== '')
    ) {
      publisher = new Publisher(this.data.metadata)
    }

    return [bookTitleGroup, contribGroup, pubDate, publisher]
  }

  contentHook(content) {
    return `<book-id book-id-type="pmc-domain-name">${
      this.data.domainId
    }</book-id>${content.join('')}`
  }

  hasAuthors(authors) {
    let exist = false

    authors.forEach(author => {
      exist =
        Object.keys(author).some(prop => author[prop] !== '') && exist === false
          ? true
          : exist
    })

    return exist
  }
}

module.exports = BookMeta
