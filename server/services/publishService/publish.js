/* eslint-disable global-require */
const { BookComponent, Book, Errors } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const AgreementCheck = require('./agreementCheck')

const logger = getRawLogger()

class Publish {
  constructor(publishElement, data) {
    this.userId = data.userId
    this.manual = data.manual || true
    this.transaction = data.transaction
    this.publishElement = publishElement
  }

  async validate() {
    const { status, alias } = this.publishElement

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
    const agreement = new AgreementCheck()

    let bookComponent = this.publishElement

    const book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    if (await agreement.check()) {
      const chapterUpdate = new Chapter({
        status: 'publishing',
        bookComponent,
        transaction: this.transaction,
        currentUser: this.userId,
      })

      bookComponent = await chapterUpdate.executeCommand('updateStatus')

      const ncbiData = {
        ...(await agreement.openAccessMatchesPmcBook()),
        ...(await agreement.ukpmcMatchesPmcBook()),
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
          currentUser: this.userId,
        })

        await domainChapter.executeCommand('ingestToPMC')
      }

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
}

module.exports = Publish
