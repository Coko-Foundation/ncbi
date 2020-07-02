/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const TocEntry = require('./tocEntry')

const ContentType = {
  backMatter: 'back-matter',
  body: 'book-body',
  frontMatter: 'front-matter',
}

class Toc extends XmlBuilder {
  get mainTag() {
    return 'toc-div'
  }

  get isFragment() {
    return true
  }

  get attributes() {
    return {
      'content-type': ContentType[this.data.label],
    }
  }

  get children() {
    return this.data.bookComponents.map(toc => {
      const tocEntry = new TocEntry(toc)
      return tocEntry
    })
  }
}

module.exports = Toc
