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
    let surname = ''
    let givenName = ''
    let degrees = ''
    let affiliation = ''
    let email = ''
    let nameFlag = false
    let nameTag = ''

    if (this.data.user.surname) {
      surname = `<surname>${this.data.user.surname}</surname>`
      nameFlag = true
    }

    if (this.data.user.givenName) {
      givenName = `<given-names>${this.data.user.givenName}</given-names>`
      nameFlag = true
    }

    if (nameFlag) {
      nameTag = `<name>${surname}${givenName}</name>`
    }

    if (this.data.user.degrees) {
      degrees = `<degrees>${this.data.user.degrees}</degrees>`
    }

    if (this.data.user.affiliation) {
      affiliation = `<aff>${this.data.user.affiliation}</aff>`
    }

    if (this.data.user.email) {
      email = `<email>${this.data.user.email}</email>`
    }

    return `${nameTag}${degrees}${affiliation}${email}`
  }
}

module.exports = Contrib
