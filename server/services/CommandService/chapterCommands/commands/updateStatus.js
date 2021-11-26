/* eslint-disable global-require */
const {
  BookComponent,
  BookComponentFile,
  SourceConvertedFile,
  Book,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { model: Events } = require('../../../events/eventService')

const logger = getRawLogger()

class UpdateStatus {
  constructor(data) {
    this.bookComponent = data.bookComponent
    this.status = data.status
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Update Status of Book and BookComponent Command'
  }

  async run() {
    const [convertedFile] = await BookComponent.latestComponentFiles(
      this.bookComponent,
      'converted',
      this.transaction,
    )

    const sourceFiles = await SourceConvertedFile.query(this.transaction).where(
      {
        convertedId: convertedFile.id,
      },
    )

    let filesUpdate = (sourceFiles || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([convertedFile.id])

    const update = { status: this.status }

    if (this.status === 'published') {
      update.publishedDate = new Date().toISOString()

      const bookUpdated = await Book.query(this.transaction)
        .patch({
          publishedDate: update.publishedDate,
        })
        .findOne({ id: this.bookComponent.bookId })

      Events.notify('published', {
        data: [this.bookComponent],
        domains: [bookUpdated.alias],
        user: this.bookComponent.ownerId,
      })
    }

    // Update BookComponent
    const bookComponent = await BookComponent.query(this.transaction)
      .patch(update)
      .findOne({ id: this.bookComponent.id })
      .returning('*')

    await BookComponentFile.query(this.transaction)
      .patch({ status: this.data.status })
      .whereIn('id', filesUpdate)

    const book = await Book.query(this.transaction).findOne({
      id: this.bookComponent.bookId,
    })

    await book.updateStatus(this.transaction)

    logger.info(
      `BookComponent ${this.bookComponent.id} has been updated successfully with status: ${this.data.status}`,
    )

    return bookComponent
  }
}

module.exports = UpdateStatus
