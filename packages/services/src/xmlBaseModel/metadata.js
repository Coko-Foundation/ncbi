/* eslint-disable no-return-await */
/* eslint-disable array-callback-return */
/* eslint-disable handle-callback-err */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Contributor = require('./contributor')
const { parseString } = require('xml2js')

class Metadata extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      abstract: {
        path: {
          location: `abstract`,
          type: 'content',
        },
      },
      alt_title: {
        path: {
          location: `title-group alt-title`,
          type: 'content',
        },
      },
      author: {
        path: {
          location: `contrib-group`,
          type: 'xmlObject',
        },
      },
      chapter_number: {
        path: {
          location: `title-group label`,
          type: 'content',
        },
      },
      date_created: {
        path: {
          location: `pub-history date[date-type=created]`,
          type: 'content',
        },
      },
      date_updated: {
        path: {
          location: `pub-history date[date-type=updated]`,
          type: 'content',
        },
      },
      sub_title: {
        path: {
          location: `title-group sub-title`,
          type: 'content',
        },
      },
      title: {
        path: {
          location: `title-group title`,
          type: 'content',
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
