/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class PubDate extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'pub-date'
  }

  get attributes() {
    return {
      'date-type': 'pubr',
      'publication-format': 'electronic',
    }
  }

  content() {
    const date = new Date(this.data.date || '')
    return `<year>${date.getFullYear()}</year>`
  }
}

module.exports = PubDate
