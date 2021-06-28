/* eslint-disable no-return-await */
/* eslint-disable array-callback-return */
/* eslint-disable handle-callback-err */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
const { parseString } = require('xml2js')
const XmlBase = require('./xmlBase')
const Contributor = require('./contributor')

class Metadata extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      abstract: {
        path: {
          location: `abstract`,
        },
      },
      alt_title: {
        path: {
          location: [`title-group alt-title`, `book-title-group alt-title`],
        },
      },
      author: {
        path: {
          location: `contrib-group`,
        },
      },
      chapter_number: {
        path: {
          location: [`title-group label`, `book-title-group label`],
        },
      },
      date_created: {
        path: {
          location: `pub-history date[date-type=created]`,
        },
      },
      date_updated: {
        path: {
          location: `pub-history date[date-type=updated]`,
        },
      },
      sub_title: {
        path: {
          location: [`title-group sub-title`, `book-title-group sub-title`],
        },
      },
      title: {
        path: {
          location: [
            `title-group title`,
            `title-group article-title`,
            `book-title-group book-title`,
          ],
        },
      },
    }
  }

  async date_created(date) {
    if (!date) return Promise.resolve(null)
    return await new Promise(resolve => {
      parseString(
        `<date>${date}</date>`,
        { explicitArray: false, trim: true },
        (err, value) => {
          resolve(`${value.date.year}-${value.date.month}-${value.date.day}`)
        },
      )
    })
  }

  async date_updated(date) {
    if (!date) return Promise.resolve(null)
    return await new Promise(resolve => {
      parseString(
        `<date>${date}</date>`,
        { explicitArray: false, trim: true },
        (err, value) => {
          resolve(`${value.date.year}-${value.date.month}-${value.date.day}`)
        },
      )
    })
  }

  author(value) {
    const author = []

    this.xmlObject(value).map((index, v) => {
      if (this.xmlObject(v).html()) {
        author.push(new Contributor(this.xmlObject(v).html()))
      }
    })

    return author
  }
}

module.exports = Metadata
