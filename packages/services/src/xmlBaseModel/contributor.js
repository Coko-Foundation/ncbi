/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')

class Contributor extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      affiliation: {
        path: {
          location: `aff`,
          type: 'content',
        },
      },
      degrees: {
        path: {
          location: `degrees`,
          type: 'content',
        },
      },
      email: {
        path: {
          location: `email`,
          type: 'content',
        },
      },
      givenName: {
        path: {
          location: `name given-names`,
          type: 'content',
        },
      },
      surname: {
        path: {
          location: `name surname`,
          type: 'content',
        },
      },
    }
  }
}

module.exports = Contributor
