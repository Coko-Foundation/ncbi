/* eslint-disable no-param-reassign */
/* eslint-disable class-methods-use-this */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const { transformHTMLToXML } = require('./transform')
const XmlBuilder = require('./xmlBuilder')

const logger = getRawLogger()

class Permissions extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'permissions'
  }

  content() {
    const statement =
      this.data.metadata.copyrightStatement !== '' &&
      this.data.metadata.copyrightStatement !== null
        ? `<copyright-statement>${transformHTMLToXML(
            this.data.metadata.copyrightStatement,
          )}</copyright-statement>`
        : ''

    const year =
      this.data.metadata.copyrightYear !== '' &&
      this.data.metadata.copyrightYear !== null
        ? `<copyright-year>${this.data.metadata.copyrightYear}</copyright-year>`
        : ''

    const holder =
      this.data.metadata.copyrightHolder !== '' &&
      this.data.metadata.copyrightHolder !== null
        ? `<copyright-holder>${this.data.metadata.copyrightHolder}</copyright-holder>`
        : ''

    let license = ''

    if (this.context.isCollection !== true) {
      //
      // Book part wrapper level permissions XML

      const isOpenAccess = this.data.metadata.openAccess === true
      const type = isOpenAccess ? 'license-type="open-access"' : ''

      let xlink = ''

      if (
        isOpenAccess &&
        this.data.metadata.ccLicenseType !== 'public-domain' &&
        this.data.metadata.ccLicenseType !== 'other'
      ) {
        xlink = `xlink:href="https://creativecommons.org/licenses/${this.data.metadata.ccLicenseType
          .slice(3)
          .toLowerCase()}/4.0/"`
      } else if (
        isOpenAccess &&
        this.data.metadata.ccLicenseType === 'public-domain'
      ) {
        xlink = `xlink:href="https://creativecommons.org/${this.data.metadata.ccLicenseType
          .slice(3)
          .toLowerCase()}/zero/1.0/"`
      } else if (isOpenAccess && this.data.metadata.ccLicenseType === 'other') {
        xlink = ``
      }

      // Books use licenseStatement
      //
      const licenseP = this.data.metadata.licenseStatement
        ? `<license-p>${this.data.metadata.licenseStatement}</license-p>`
        : `<license-p>The license is${
            isOpenAccess ? '' : ' not'
          } open access</license-p>`

      license = `<license ${type} xmlns:xlink="http://www.w3.org/1999/xlink" ${xlink}>${licenseP}</license>`
    } else {
      //
      // Collections XML

      const isOpenAccess = this.data.metadata.openAccessLicense === true
      const type = isOpenAccess ? 'license-type="open-access"' : ''

      let xlink = ''

      if (
        isOpenAccess &&
        this.data.metadata.licenseType !== 'public-domain' &&
        this.data.metadata.licenseType !== 'other'
      ) {
        xlink = `xlink:href="https://creativecommons.org/licenses/${this.data.metadata.licenseType.toLowerCase()}/4.0/"`
      } else if (
        isOpenAccess &&
        this.data.metadata.licenseType === 'public-domain'
      ) {
        xlink = `xlink:href="https://creativecommons.org/${this.data.metadata.licenseType.toLowerCase()}/zero/1.0/"`
      } else if (isOpenAccess && this.data.metadata.licenseType === 'other') {
        xlink = ``
      }

      // Collections use licenseStatement
      //
      const licenseP = this.data.metadata.licenseStatement
        ? `<p>${transformHTMLToXML(this.data.metadata.licenseStatement)}</p>`
        : `<p>The license is${isOpenAccess ? '' : ' not'} open access</p>`

      license = `<license ${type} xmlns:xlink="http://www.w3.org/1999/xlink" ${xlink}>${licenseP}</license>`
    }

    logger.info(`build permissions : ${this.data.metadata.copyrightStatement}`)

    return `${statement}${year}${holder}${license}`
  }
}

module.exports = Permissions
