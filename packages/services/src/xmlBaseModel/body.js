/* eslint-disable no-return-await */
/* eslint-disable array-callback-return */
/* eslint-disable handle-callback-err */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Sec = require('./section')

class Body extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      content: {
        path: {
          location: `*`,
          type: 'xmlObject',
        },
      },
      section: {
        path: {
          location: `sec`,
          type: 'xmlObject',
        },
      },
    }
  }

  section() {
    const section = []
    this.xmlObject('sec').map((index, v) => {
      section.push(new Sec(this.xmlObject(v).html()))
    })
    return section
  }
}

module.exports = Body
