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
  SourceConvertedFile,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const notify = require('../notify')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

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

    this.bookComponent = await BookComponent.query(this.trx)
      .patch({
        status: this.notification.hasErrors() ? 'loading-errors' : 'preview',
        metadata: bookComponent.metadata,
      })
      .findOne({ id: bookComponentId })
      .returning('*')

    // Update ConvertedFile
    const [convertedFile] = await BookComponent.latestComponentFiles(
      bookComponent,
      'converted',
      this.trx,
    )

    const sourceFile = await SourceConvertedFile.query(this.transaction).where({
      convertedId: convertedFile.id,
    })

    let filesUpdate = (sourceFile || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([convertedFile.id])

    await BookComponentFile.query(this.trx)
      .patch({
        status: this.notification.hasErrors() ? 'loading-errors' : 'preview',
      })
      .whereIn('id', filesUpdate)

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
