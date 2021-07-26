/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class Contrib extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'contrib'
  }

  get attributes() {
    return {
      'contrib-type': this.data.attributes.type,
    }
  }

  content() {
    return `<name>
              <surname>${this.data.user.surname}</surname>
              <given-names>${this.data.user.givenName}</given-names>
            </name>
            <degrees>${this.data.user.degrees}</degrees>
            <aff>${this.data.user.affiliation}</aff>
            <email>${this.data.user.email}</email>`
  }
}

module.exports = Contrib
