/* eslint-disable no-param-reassign */
/* eslint-disable class-methods-use-this */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const { transformHTMLToXML } = require('./transform')
const XmlBuilder = require('./xmlBuilder')

const logger = getRawLogger()

class Abstract extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'abstract'
  }

  content() {
    const title =
      this.data.abstractTitle !== null
        ? `<title>${this.data.abstractTitle}</title>`
        : ''

    const content =
      this.data.abstract !== null ? transformHTMLToXML(this.data.abstract) : ''

    logger.info(`build book level abstract : ${this.data.abstractTitle}  `)

    return `${title}${content}`
  }
}

module.exports = Abstract
