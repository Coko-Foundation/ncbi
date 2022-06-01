const { logger } = require('@coko/server')
const { Book } = require('@pubsweet/models')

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
    logger.info(`running: ${this.title()}`)

    const { bookId, workflow, fundedContentType } = this.data

    logger.info(`bookId: ${bookId}`)
    logger.info(`workflow: ${workflow}`)
    logger.info(`fundedContentType: ${fundedContentType}`)

    const book = await Book.query(this.transaction).findOne({ id: bookId })

    return book

    // Update the column "components" of the Collection because it will have the reference to the old version of the book
  }
}

module.exports = NewVersion
