/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const CollectionMeta = require('./collectionMeta')
const BookMeta = require('./bookMeta')
const TocDiv = require('./TocDiv')

class XmlToc extends XmlBuilder {
  get mainTag() {
    return 'book-part-wrapper'
  }
  get attributes() {
    return {
      'dtd-version': '2.0',
      id: 'toc',
      'xmlns:ali': 'http://www.niso.org/schemas/ali/1.0/',
      'xmlns:mml': 'http://www.w3.org/1998/Math/MathML',
      'xmlns:xi': 'http://www.w3.org/2001/XInclude',
      'xmlns:xlink': 'http://www.w3.org/1999/xlink',
    }
  }

  get children() {
    const collectionMeta = new CollectionMeta()
    const bookMeta = new BookMeta()

    const tocDiv = this.data.map(div => {
      const tD = new TocDiv(div)
      return tD
    })

    return [collectionMeta, bookMeta].concat(tocDiv)
  }

  contentHook(content) {
    content.splice(0, 2)
    return `${content[0]}${content[1]}<toc>${content.join('')}</toc>`
  }
}

module.exports = XmlToc
