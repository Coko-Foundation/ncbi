/* eslint-disable no-return-await */
/* eslint-disable array-callback-return */
/* eslint-disable handle-callback-err */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')

class Section extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      p: {
        path: {
          location: `p`,
        },
      },
      title: {
        path: {
          location: `title`,
        },
      },
    }
  }
}

module.exports = Section
