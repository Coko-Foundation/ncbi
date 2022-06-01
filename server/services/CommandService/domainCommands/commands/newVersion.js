const { logger } = require('@coko/server')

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
    const { bookId, workflow, fundedContentType } = this.data

    logger.info(`running: ${this.title()}`)
    logger.info(`bookId: ${bookId}`)
    logger.info(`workflow: ${workflow}`)
    logger.info(`fundedContentType: ${fundedContentType}`)
    // Update the column "components" of the Collection because it will have the reference to the old version of the book
  }
}

module.exports = NewVersion
