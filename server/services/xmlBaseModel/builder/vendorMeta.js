/* eslint-disable class-methods-use-this */
const crypto = require('crypto')
const XmlBuilder = require('./xmlBuilder')

class VendorMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get doctype() {
    return `book-submit SYSTEM "books-submit-vendor.dtd"`
  }

  get attributes() {
    return {
      'bcms-id': this.data.objectId,
      'job-id': crypto.randomBytes(3).toString('hex'),
      'submission-type': this.data.submissionType,
    }
  }

  get mainTag() {
    return 'book-submit'
  }

  content() {
    return ``
  }
}

module.exports = VendorMeta
