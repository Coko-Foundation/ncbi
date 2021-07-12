/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  BookComponent,
  BookComponentFile,
  Book,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { pubsubManager } = require('pubsweet-server')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const logger = getRawLogger()
const notify = require('../notify')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    logger.info(
      `Kafka Parsed Message data: ${JSON.stringify(
        this.notification,
      )} job id: ${this.notification.data.id}`,
    )

    const { bookComponentId } = await NcbiNotificationMessage.query(
      this.trx,
    ).findOne({
      jobId: this.notification.data.id,
    })

    const bookComponent = await BookComponent.query(this.trx)
      .findOne({
        id: bookComponentId,
      })
      .throwIfNotFound()

    bookComponent.metadata.url = this.notification.data.url

    let { status } = bookComponent

    if (bookComponent.status !== 'in-review') {
      status = this.notification.hasErrors() ? 'error' : 'preview'
    }

    this.bookComponent = await BookComponent.query(this.trx)
      .patch({
        status,
        metadata: bookComponent.metadata,
      })
      .findOne({ id: bookComponentId })
      .returning('*')

    // Update ConvertedFile
    const bookComponentFile = await BookComponentFile.query(this.trx)
      .select(['*'])
      .distinctOn('parent_id')
      .where({
        bookComponentId,
      })
      .orderByRaw('parent_id, created desc')

    await BookComponentFile.query(this.trx)
      .patch({
        status: this.notification.hasErrors() ? 'error' : 'preview',
      })
      .whereIn(
        'id',
        bookComponentFile.map(bcf => bcf.id),
      )

    // Update Book status if necessary
    const book = await Book.query(this.trx).findOne({
      id: bookComponent.bookId,
    })

    await book.updateStatus(this.trx)

    if (!this.notification.hasErrors()) {
      notify('previewGenerated', {
        bookComponentTitle: bookComponent.title,
        ownerId: bookComponent.ownerId,
      })
    }

    if (this.bookComponent) {
      pubsub.publish(`${CONVERSION_COMPLETED}.${this.bookComponent.bookId}`, {
        id: this.bookComponent.id,
      })
    }

    return {
      bookComponent: this.bookComponent,
      error: this.notification.hasErrors(),
      notification: this.notification,
    }
  }
}

module.exports = BookComponentPreview
