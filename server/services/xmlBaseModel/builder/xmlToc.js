/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
// const CollectionMeta = require('./collectionMeta')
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
    // const collectionMeta = new CollectionMeta()
    const bookMeta = new BookMeta(this.data, this.context)

    const tocDiv = this.data.divisions.map(div => {
      if (div.bookComponents && div.bookComponents.length === 0)
        return undefined

      if (
        div.label === 'body' &&
        this.data.settings.toc.order_chapters_by === 'title'
      ) {
        const tD = new TocDiv(
          {
            attributes: [{ 'content-type': div.label }],
            group: 'alpha-index',
            emitPI: true,
            tocEntries: div.bookComponents,
            group_chapters_in_parts: this.data.settings.toc
              .group_chapters_in_parts,
          },
          this.data,
        )

        return tD
      }

      const tD = new TocDiv(
        {
          attributes: [{ 'content-type': div.label }],
          tocEntries: div.bookComponents,
        },
        this.data,
      )

      return tD
    })

    // Until we sort out Collections , leave out CollectionMeta
    // return [collectionMeta, bookMeta].concat(tocDiv)
    return [bookMeta].concat(tocDiv)
  }

  contentHook(content) {
    // Until we sort out Collections , leave out CollectionMeta
    // const rest = content.splice(0, 2)
    // return `${rest[0]}${rest[1]}<toc>${content.join('')}</toc>`

    const rest = content.splice(0, 1)
    return `${rest[0]}<toc>${content.join('')}</toc>`
  }
}

module.exports = XmlToc
