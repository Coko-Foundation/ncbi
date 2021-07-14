const { UserInputError } = require('apollo-server-express')

const { BookComponent, Book } = require('@pubsweet/models')
const { useTransaction } = require('@coko/server')
const { agreementRequest } = require('../../../axiosService')

const PreviewCreate = require('../../../bookComponent/previewCreate')
const notify = require('../../../notify')

const UNIQUE_ACCEPTABLE_AGGREMENTS = [
  'Works of the U.S. Government',
  'Customized Agreement',
  'NCBI Bookshelf Restricted Access',
  'NCBI Books Online Agreement',
  'Bookshelf Full Participation',
  'NLM LitArch Participation',
  'Additional Title Amendment',
]

class PublishComponent {
  constructor(data) {
    this.id = data.id
    this.userId = data.userId
    this.agreementError = false
    this.bookAgreements = []
    this.collectionAgreements = []
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter/Book Publish Command'
  }

  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../../domainCommands/domain')

    let bookComponent = await BookComponent.query().findOne({ id: this.id })

    const book = await Book.query().findOne({ id: bookComponent.bookId })

    await this.hasExactlyOneAgreement(book.domain)

    if (!this.agreementError) {
      bookComponent = bookComponent
        .$query()
        .patch({
          publishedDate: new Date().toISOString(),
          status: 'publishing',
        })
        .returning('*')

      notify('bookComponentPublished', {
        id: bookComponent.bookId,
        title: bookComponent.title,
      })

      const ncbiData = {
        ...(await this.openAccessMatchesPmcBook()),
        ...(await this.ukpmcMatchesPmcBook()),
      }

      const domain = new Domain({ id: book.id, ncbiData })
      await domain.executeCommand('update')

      await this.releaseToNCBI()

      return bookComponent
    }

    throw new UserInputError(this.agreementError)
  }

  releaseToNCBI() {
    return useTransaction(async trx => {
      const bookComponent = await BookComponent.query().findOne({ id: this.id })

      // const publishedFiles = await BookComponent.hasPublishedVersions(
      //   bookComponent,
      //   trx,
      // )

      // const book = await Book.query(trx).findOne({ id: bookComponent.bookId })

      // if (publishedFiles.length > 0 && book.settings.requireApprovalPreview) {

      // }

      const previewCreate = new PreviewCreate(
        { bookComponent, publish: 'finalPublish' },
        trx,
      )

      await previewCreate.start()

      return bookComponent
    })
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

module.exports = PublishComponent
