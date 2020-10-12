/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

const Date = require('./date')

class PubHistory extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'pub-history'
  }

  get children() {
    const children = []

    if (this.data.date && this.data.date.created) {
      children.push(
        new Date(
          {
            attributes: { type: 'created' },
            date: this.data.date.created,
          },
          this.context,
        ),
      )
    }

    if (this.data.date && this.data.date.updated) {
      children.push(
        new Date(
          {
            attributes: { type: 'updated' },
            date: this.data.date.updated,
          },
          this.context,
        ),
      )
    }

    return children
  }
}

module.exports = PubHistory
