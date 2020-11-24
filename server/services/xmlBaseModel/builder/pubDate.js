/* eslint-disable class-methods-use-this */
const moment = require('moment')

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
    const year = this.data.date
      ? moment(this.data.date, this.data.format).format('YYYY')
      : ''
    return `<year>${year}</year>`
  }
}

module.exports = PubDate
