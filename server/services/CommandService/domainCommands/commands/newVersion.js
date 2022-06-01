const { logger } = require('@coko/server')
const { Book } = require('@pubsweet/models')
const pick = require('lodash/pick')

class NewVersion {
  constructor({ transaction, user, ...data }) {
    this.data = {
      ...data,
    }

    this.user = data.user
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Version Create Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    logger.info(`running: ${this.title()}`)

    const { bookId, workflow, fundedContentType } = this.data

    logger.info(`bookId: ${bookId}`)
    logger.info(`workflow: ${workflow}`)
    logger.info(`fundedContentType: ${fundedContentType}`)

    const bookCurrVer = await Book.query(this.transaction).findOne({
      id: bookId,
    })

    const bookNewVerData = {
      ...pick(bookCurrVer, [
        'title',
        'workflow',
        'fundedContentType',
        'organisationId',
        'collectionId',
        'metadata',
        'settings',
      ]),
      workflow,
      fundedContentType,
    }

    const domain = new Domain({
      ...bookNewVerData,
      user: this.user,
      transaction: this.transaction,
      isNewVersion: true,
    })

    const bookNewVer = await domain.executeCommand('create')

    return bookNewVer
  }
}

module.exports = NewVersion
