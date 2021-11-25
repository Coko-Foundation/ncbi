/* eslint-disable global-require */
const {
  BookComponent,
  BookComponentFile,
  SourceConvertedFile,
  Book,
  Errors,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { agreementRequest } = require('../../../axiosService')

const { model: Events } = require('../../../events/eventService')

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
    const loadingErrors = await Errors.query(this.transaction)
      .distinctOn('severity')
      .where({
        bookComponentId: this.id,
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

    const book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    await this.hasExactlyOneAgreement(book.domain)

    if (!this.agreementError) {
      bookComponent = await BookComponent.query(this.transaction)
        .patch({
          status: 'publishing',
        })
        .findOne({ id: bookComponent.id })
        .returning('*')

      notify('bookComponentPublished', {
        id: bookComponent.id,
        title: bookComponent.title,
      })

      const ncbiData = {
        ...(await this.openAccessMatchesPmcBook()),
        ...(await this.ukpmcMatchesPmcBook()),
      }

      const domain = new Domain({
        id: book.id,
        ncbiData,
        transaction: this.transaction,
      })

      await domain.executeCommand('update')

      if (bookComponent.componentType === 'toc') {
        logger.info(`Start sending Toc xml to be previewed`)
        const domainToc = new Domain({ bookComponent })
        await domainToc.executeCommand('sendTocPMC')
      } else {
        const domainChapter = new Chapter({
          bookComponent,
          publishType: 'publish',
          transaction: this.transaction,
        })

        await domainChapter.executeCommand('ingestToPMC')
      }

      await this.updateStatus('published')

      Events.notify('published', {
        data: [bookComponent],
        books: [bookComponent.bookId],
        user: this.userId,
      })

      return bookComponent
    }

    await this.updateStatus('publish-failed')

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

  async updateStatus(status) {
    const bookComponent = await BookComponent.query(this.transaction).findOne({
      id: this.id,
    })

    const files = await BookComponent.latestComponentFiles(
      bookComponent,
      'converted',
      this.transaction,
    )

    const convertedId = files[0].id

    const sourceFiles = await SourceConvertedFile.query(this.transaction).where(
      {
        convertedId,
      },
    )

    let filesUpdate = (sourceFiles || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([convertedId])

    const update = { status }

    if (status === 'published') {
      update.publishedDate = new Date().toISOString()

      await Book.query(this.transaction)
        .patch({
          publishedDate: update.publishedDate,
        })
        .findOne({ id: bookComponent.bookId })
    }

    // Update BookComponent
    await BookComponent.query(this.transaction)
      .patch(update)
      .findOne({ id: this.id })

    await BookComponentFile.query(this.transaction)
      .patch({ status })
      .whereIn('id', filesUpdate)

    const book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    await book.updateStatus(this.transaction)
  }
}

module.exports = PublishComponent
