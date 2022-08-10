/* eslint-disable class-methods-use-this */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const XmlBuilder = require('./xmlBuilder')

const logger = getRawLogger()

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
        ? `<publisher-name>${this.replaceSpecailChars(
            this.data.pub_name,
          )}</publisher-name>`
        : ''

    const loc =
      this.data.pub_loc !== ''
        ? `<publisher-loc>${this.replaceSpecailChars(
            this.data.pub_loc,
          )}</publisher-loc>`
        : ''

    logger.info(
      `build xml publisher loc/name: ${this.data.pub_name}, ${this.data.pub_loc} : result ${name}${loc} `,
    )

    return `${name}${loc}`
  }

  replaceSpecailChars(str) {
    return str.toString().replaceAll('&', '&amp;')
  }
}

module.exports = Publisher
