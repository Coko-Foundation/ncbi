/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class Publisher extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'publisher'
  }

  content() {
    const name =
      this.data.pub_name !== ''
        ? `<publisher-name>${this.data.pub_name}</publisher-name>`
        : ''
    const loc =
      this.data.pub_loc !== ''
        ? `<publisher-loc>${this.data.pub_loc}</publisher-loc>`
        : ''
    return `${name}${loc}`
  }
}

module.exports = Publisher
