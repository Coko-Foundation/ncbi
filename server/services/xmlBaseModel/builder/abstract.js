/* eslint-disable class-methods-use-this */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const cheerio = require('cheerio')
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
      this.data.abstractTitle !== ''
        ? `<title>${this.data.abstractTitle}</title>`
        : ''

    if (this.data.abstract) {
      const abstractHtmlObject = cheerio.load(this.data.abstract, null, false)

      // console.log(this.data.abstract)

      // console.log(abstractHtmlObject.html())

      abstractHtmlObject('p').each((index, element) => {
        // console.log(element.name)
      })
    }

    const content = this.data.abstract !== '' ? `${this.data.abstract}` : ''

    logger.info(`build book level abstract : ${this.data.abstractTitle}  `)

    return `${title}${content}`
  }
}

module.exports = Abstract
