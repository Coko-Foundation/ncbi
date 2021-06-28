/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Metadata = require('./metadata')
const Body = require('./body')

class BookPart extends XmlBase {
  schema() {
    return {
      bookTitle: {
        path: {
          location: [`book-title-group book-title`],
        },
      },
      body: {
        path: {
          location: `body`,
        },
      },
      metadata: {
        path: {
          location: [`book-meta`, `book-part-meta`, `article-meta`],
        },
      },
      namedBookPartBody: {
        path: {
          location: `named-book-part-body`,
        },
      },
    }
  }

  metadata(value) {
    if (!value) return null
    return new Metadata(value)
  }

  body(value) {
    if (!value) return null
    return new Body(`<body>${value}</body>`)
  }

  namedBookPartBody(value) {
    if (!value) return null
    return new Body(value)
  }
}

module.exports = BookPart
