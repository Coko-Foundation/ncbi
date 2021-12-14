/* eslint-disable no-param-reassign */
/* eslint-disable class-methods-use-this */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const { transformHTMLToXML } = require('./transform')
const XmlBuilder = require('./xmlBuilder')

const logger = getRawLogger()

class Permissions extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'permissions'
  }

  content() {
    const statement =
      this.data.metadata.copyrightStatement !== '' &&
      this.data.metadata.copyrightStatement !== null
        ? `<copyright-statement>${transformHTMLToXML(
            this.data.metadata.copyrightStatement,
          )}</copyright-statement>`
        : ''

    const year =
      this.data.metadata.copyrightYear !== ''
        ? `<copyright-year>${this.data.metadata.copyrightYear}</copyright-year>`
        : ''

    const holder =
      this.data.metadata.copyrightHolder !== ''
        ? `<copyright-holder>${this.data.metadata.copyrightHolder}</copyright-holder>`
        : ''

    logger.info(
      `build book level permissions : ${this.data.metadata.copyrightHolder}  `,
    )

    return `${statement}${year}${holder}`
  }
}

module.exports = Permissions
