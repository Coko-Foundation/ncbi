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
      'publication-format': 'electornic',
    }
  }

  content() {
    const date = (this.data.date || '').split('-')
    return `<year>${date[2]}</year>`
  }
}

module.exports = PubDate
