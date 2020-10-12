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
    return `
    <publisher-name>${this.data.pub_name}</publisher-name>
    <publisher-loc>${this.data.pub_loc}</publisher-loc>`
  }
}

module.exports = Publisher
