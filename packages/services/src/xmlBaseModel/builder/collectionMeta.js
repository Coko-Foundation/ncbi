/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class CollectionMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'collection-meta'
  }

  content() {
    return false
  }
}

module.exports = CollectionMeta
