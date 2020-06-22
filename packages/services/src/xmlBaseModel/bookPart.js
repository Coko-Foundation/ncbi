/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Metadata = require('./metadata')

class BookPart extends XmlBase {
  get root() {
    return 'book-part'
  }

  schema() {
    return {
      metadata: {
        path: {
          location: `book-part-meta`,
          type: 'xmlObject',
        },
      },
    }
  }

  metadata(value) {
    return new Metadata(value)
  }
}

module.exports = BookPart
