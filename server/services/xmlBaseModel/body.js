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
        },
      },
      section: {
        path: {
          children: ['sec'],
          location: `body`,
        },
      },
    }
  }

  section(value) {
    const section = []

    value
      .filter((i, el) => el.attribs['sec-type'] !== 'figs-and-tables')
      .map((index, v) => {
        section.push(new Sec(v.children))
      })

    return section
  }
}

module.exports = Body
