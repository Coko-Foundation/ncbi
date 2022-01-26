/* eslint-disable global-require */
const { BookComponent, Book, Errors } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { agreementRequest } = require('../axiosService')

const UNIQUE_ACCEPTABLE_AGGREMENTS = [
  'Works of the U.S. Government',
  'Customized Agreement',
  'NCBI Bookshelf Restricted Access',
  'NCBI Books Online Agreement',
  'Bookshelf Full Participation',
  'NLM LitArch Participation',
  'Additional Title Amendment',
]

class AgreementCheck {
  constructor(domain) {
    this.agreementError = false
    this.bookAgreements = []
    this.collectionAgreements = []
    this.domain = domain
  }

  async updateDomain(ncbiData) {
    const Domain = require('../CommandService/domainCommands/domain')

    const domain = new Domain({
      id: this.domain.id,
      ncbiData,
      transaction: this.transaction,
    })

    await domain.executeCommand('update')
  }

  async check() {
    await this.hasExactlyOneAgreement(this.domain.domain)

    if (!this.agreementError) {
      const ncbiData = {
        ...(await this.openAccessMatchesPmcBook()),
        ...(await this.ukpmcMatchesPmcBook()),
      }

      await this.updateDomain(ncbiData)
      return true
    }

    return false
  }

  async hasExactlyOneAgreement(domain) {
    // Check Book Agreement
    const {
      data: { results },
    } = await agreementRequest(domain)

    this.bookAgreements = results

    const bookMainAgreements = this.bookAgreements.filter(result =>
      UNIQUE_ACCEPTABLE_AGGREMENTS.includes(
        result.agreement.agreement_type.title,
      ),
    )

    if (bookMainAgreements.length > 1) {
      this.agreementError = `The book is linked to more than one agreement of the following types: ${UNIQUE_ACCEPTABLE_AGGREMENTS}`
    }

    // // Check Collection of the Book Agreement
    // this.collectionAgreements = await agreementRequest('gene')

    // const collectionMainAgreements = this.collectionAgreements.filter(
    //   result =>
    //     UNIQUE_ACCEPTABLE_AGGREMENTS.includes(
    //       result.agreement.agreement_type.title,
    //     ),
    // )

    // if (collectionMainAgreements.length > 1) {
    //   this.agreementError = `The book is linked to more than one agreement of the following types: ${UNIQUE_ACCEPTABLE_AGGREMENTS}`
    // }

    // if (
    //   bookMainAgreements.length === 0 &&
    //   collectionMainAgreements.length === 0
    // ) {
    //   this.agreementError = `Neither the book nor the parent collection is linked to an agreement.`
    // }
  }

  async openAccessMatchesPmcBook() {
    let filteredOAagreements = this.bookAgreements.find(
      result => result.agreement.agreement_type.title === 'Access Amendment',
    )

    filteredOAagreements =
      filteredOAagreements ||
      this.bookAgreements.find(
        result => result.agreement.agreement_type.title === 'PMCI Permission',
      )

    filteredOAagreements =
      filteredOAagreements ||
      this.bookAgreements.find(result =>
        UNIQUE_ACCEPTABLE_AGGREMENTS.includes(
          result.agreement.agreement_type.title,
        ),
      )

    let ncbiData = { entire_journal_open_access: false }

    if (filteredOAagreements) {
      const entireJournalOpenAccess = !!(
        filteredOAagreements.open_access.toLowerCase() === 'all' ||
        filteredOAagreements.open_access.toLowerCase() === 'yes'
      )

      ncbiData = { entire_journal_open_access: entireJournalOpenAccess }
    }

    return ncbiData
  }

  async ukpmcMatchesPmcBook() {
    let filteredAgreements = this.bookAgreements.find(
      result => result.agreement.agreement_type.title === 'PMCI Permission',
    )

    filteredAgreements =
      filteredAgreements ||
      this.bookAgreements.find(
        result => result.agreement.agreement_type.title === 'Access Amendment',
      )

    filteredAgreements =
      filteredAgreements ||
      this.bookAgreements.find(result =>
        UNIQUE_ACCEPTABLE_AGGREMENTS.includes(
          result.agreement.agreement_type.title,
        ),
      )

    return {
      'ukpmc-journal':
        filteredAgreements &&
        filteredAgreements.sites.toLowerCase().includes('ukpmc'),
    }
  }
}

module.exports = AgreementCheck
