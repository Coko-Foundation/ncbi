/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Metadata = require('./metadata')
const Body = require('./body')

class BookPart extends XmlBase {
  schema() {
    return {
      body: {
        path: {
          location: `body`,
          type: 'xmlObject',
        },
      },
      metadata: {
        path: {
          location: `book-part-meta`,
          type: 'xmlObject',
        },
      },
      namedBookPartBody: {
        path: {
          location: `named-book-part-body`,
          type: 'xmlObject',
        },
      },
    }
  }

  metadata(value) {
    return new Metadata(value)
  }

  body(value) {
    if (!value) return null
    return new Body(value)
  }

  namedBookPartBody(value) {
    if (!value) return null
    return new Body(value)
  }
}

module.exports = BookPart
