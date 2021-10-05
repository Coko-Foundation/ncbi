/* eslint-disable global-require */
const { BookComponent, Book, Errors, Collection } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { agreementRequest } = require('../../../axiosService')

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
    this.manual = data.manual || true
    this.agreementError = false
    this.bookAgreements = []
    this.collectionAgreements = []
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter/Book Publish Command'
  }

  async validate() {
    const { status, alias } = await BookComponent.query(
      this.transaction,
    ).findOne({
      id: this.id,
    })

    if (status === 'publish-failed') return true

    const loadingErrors = await Errors.query(this.transaction)
      .distinctOn('severity')
      .where({
        bcmsId: alias,
        history: false,
        errorCategory: 'loading-errors',
      })

    let loadingError = ''

    if (this.manual) {
      loadingError = loadingErrors.every(
        error => error.severity === 'warning' || error.severity === 'query',
      )

      logger.info(`Loading Error Query result: ${loadingError}`)
      return loadingError
    }

    logger.info(`Loading Error Warning result: ${loadingError}`)
    loadingError = loadingErrors.every(error => error.severity === 'warning')
    return loadingError
  }

  async run() {
    const Domain = require('../../domainCommands/domain')
    const { Chapter } = require('../../..')

    let bookComponent = await BookComponent.query(this.transaction).findOne({
      id: this.id,
    })

    let book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    await this.hasExactlyOneAgreement(book)

    if (!this.agreementError) {
      const chapterUpdate = new Chapter({
        status: 'publishing',
        bookComponent,
        transaction: this.transaction,
        currentUser: this.userId,
      })

      bookComponent = await chapterUpdate.executeCommand('updateStatus')

      const ukpmc = await this.ukpmcMatchesPmcBook()
      const openAccess = await this.openAccessMatchesPmcBook()

      // there is an update of the book at the updateStatus command above
      // which changes the book model status and we need to take the updated one
      book = await Book.query(this.transaction).findOne({
        id: bookComponent.bookId,
      })

      book.metadata.openAccess = openAccess || false
      book.settings.UKPMC = ukpmc || false

      const domain = new Domain({
        id: book.id,
        input: book,
        transaction: this.transaction,
      })

      await domain.executeCommand('update')

      const domainChapter = new Chapter({
        bookComponent,
        publishType: 'publish',
        transaction: this.transaction,
        currentUser: this.userId,
      })

      await domainChapter.executeCommand('ingestToPMC')

      return bookComponent
    }

    const chapterUpdate = new Chapter({
      status: 'publish-failed',
      bookComponent,
      transaction: this.transaction,
      currentUser: this.userId,
    })

    await chapterUpdate.executeCommand('updateStatus')

    return false
  }

  async hasExactlyOneAgreement({ domain, collectionId }) {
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

    let collection = null
    let collectionMainAgreements = []

    if (collectionId) {
      collection = await Collection.query().findOne({
        id: collectionId,
      })
    }

    if (collection) {
      // Check Collection of the Book Agreement
      const {
        data: { results: collectionResult },
      } = await agreementRequest(collection.domain)

      this.collectionAgreements = collectionResult

      collectionMainAgreements = this.collectionAgreements.filter(result =>
        UNIQUE_ACCEPTABLE_AGGREMENTS.includes(
          result.agreement.agreement_type.title,
        ),
      )

      if (collectionMainAgreements.length > 1) {
        this.agreementError = `The book is linked to more than one agreement of the following types: ${UNIQUE_ACCEPTABLE_AGGREMENTS}`
      }
    }

    if (
      bookMainAgreements.length === 0 &&
      collectionMainAgreements.length === 0
    ) {
      this.agreementError = `Neither the book nor the parent collection is linked to an agreement.`
    }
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

    let entireJournalOpenAccess = false

    if (filteredOAagreements) {
      entireJournalOpenAccess = !!(
        filteredOAagreements.open_access.toLowerCase() === 'all' ||
        filteredOAagreements.open_access.toLowerCase() === 'yes'
      )
    }

    return entireJournalOpenAccess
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

    return (
      filteredAgreements &&
      filteredAgreements.sites.toLowerCase().includes('ukpmc')
    )
  }
}

module.exports = PublishComponent
