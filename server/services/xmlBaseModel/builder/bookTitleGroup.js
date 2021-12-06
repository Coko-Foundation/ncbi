/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const { transformHTMLToXML } = require('./transform')

class BookTitleGroup extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'book-title-group'
  }

  content() {
    const titleXML = this.data.title
      ? transformHTMLToXML(this.data.title)
      : 'Untitled'

    const titleXMLTag = `<book-title>${titleXML}</book-title>`

    const subtitleXML = this.data.subTitle
      ? transformHTMLToXML(this.data.subTitle)
      : ''

    const subtitleXMLTag = subtitleXML
      ? `<subtitle>${subtitleXML}</subtitle>`
      : ''

    const altTitleXML = this.data.altTitle
      ? transformHTMLToXML(this.data.altTitle)
      : ''

    const altTitleXMLTag = altTitleXML
      ? `<alt-title>${altTitleXML}</alt-title>`
      : ''

    return `${titleXMLTag}${subtitleXMLTag}${altTitleXMLTag}`
  }
}

module.exports = BookTitleGroup
