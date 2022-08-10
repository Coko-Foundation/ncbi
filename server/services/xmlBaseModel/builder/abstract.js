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
    const title = this.data.abstractTitle
      ? `<title>${this.replaceSpecailChars(this.data.abstractTitle)}</title>`
      : ''

    const content = this.data.abstract
      ? this.replaceSpecailChars(transformHTMLToXML(this.data.abstract))
      : ''

    // Graphic
    let graphicTag = ''
    const useGraphic = this.data.fileAbstract !== null

    if (useGraphic) {
      if (this.data.abstractGraphic) {
        const fileName = this.data.abstractGraphic.name

        graphicTag = `<graphic xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="${fileName}"></graphic>`
      }
    }

    const abstractTag = `${title}${graphicTag}${content}`

    logger.info(`build abstract : ${abstractTag}  `)

    return abstractTag
  }

  replaceSpecailChars(str) {
    return str.toString().replaceAll('&', '&amp;')
  }
}

module.exports = Abstract
