/* eslint-disable no-param-reassign */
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

    let abstractHtmlObject = ''

    if (this.data.abstract) {
      abstractHtmlObject = cheerio.load(this.data.abstract, null, false)

      abstractHtmlObject('strong').each((index, element) => {
        element.tagName = 'bold'
      })

      abstractHtmlObject('em').each((index, element) => {
        element.tagName = 'italic'
      })

      abstractHtmlObject('em').each((index, element) => {
        element.tagName = 'italic'
      })

      abstractHtmlObject('li').each((index, element) => {
        element.tagName = 'list-item'
      })

      abstractHtmlObject('ol').attr('list-type', 'order')

      abstractHtmlObject('ol').each((index, element) => {
        element.tagName = 'list'
      })

      abstractHtmlObject('ul').attr('list-type', 'bullet')

      abstractHtmlObject('ul').each((index, element) => {
        element.tagName = 'list'
      })

      abstractHtmlObject('ol').attr('list-type', 'order')

      abstractHtmlObject('a').removeAttr('target')
      abstractHtmlObject('a').removeAttr('rel')

      // xmlns:xlink="http://www.w3.org/1999/xlink" ext-link-type="uri"
      abstractHtmlObject('a').attr(
        'xmlns:xlink',
        'http://www.w3.org/1999/xlink',
      )

      abstractHtmlObject('a').attr('ext-link-type', 'uri')

      abstractHtmlObject('a').each((index, element) => {
        element.tagName = 'ext-link'
        const link = element.attribs.href
        element.attribs['xlink:href'] = link
      })

      abstractHtmlObject('ext-link').removeAttr('href')

      abstractHtmlObject('p').removeAttr('class')
    }

    const content = this.data.abstract !== '' ? abstractHtmlObject.html() : ''

    logger.info(`build book level abstract : ${this.data.abstractTitle}  `)

    return `${title}${content}`
  }
}

module.exports = Abstract
