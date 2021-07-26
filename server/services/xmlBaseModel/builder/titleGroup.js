/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class TitleGroup extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'toc-title-group'
  }

  content() {
    return `<title>${this.data.title}</title>`
  }
}

module.exports = TitleGroup
