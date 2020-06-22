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
          location: `${this.root}.aff`,
          type: 'content',
        },
      },
      degrees: {
        path: {
          location: `${this.root}.degrees`,
          type: 'content',
        },
      },
      email: {
        path: {
          location: `${this.root}.email`,
          type: 'content',
        },
      },
      givenName: {
        path: {
          location: `${this.root}.name.given-names`,
          type: 'content',
        },
      },
      surname: {
        path: {
          location: `${this.root}.name.surname`,
          type: 'content',
        },
      },
    }
  }
}

module.exports = Contributor
