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

const DivisionService = require('../division/divisionService')
const BookComponentOrder = require('../bookComponent/bookComponentOrder')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    const {
      bookComponentId,
      packageType,
    } = await NcbiNotificationMessage.query(this.trx).findOne({
      jobId: this.notification.data.id,
    })

    let status = this.notification.hasErrors() ? 'loading-errors' : 'preview'

    if (packageType === 'tocPreview') {
      status = this.notification.hasErrors() ? 'publish-failed' : 'published'
    }

    const bookComponent = await BookComponent.query(this.trx)
      .findOne({
        id: bookComponentId,
      })
      .throwIfNotFound()

    bookComponent.metadata.url = this.notification.data.url

    const updateData = {
      status,
      metadata: bookComponent.metadata,
    }

    if (status === 'published') {
      updateData.publishedDate = new Date().toISOString()
    }

    this.bookComponent = await BookComponent.query(this.trx)
      .patch(updateData)
      .findOne({ id: bookComponent.id })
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
      .patch({ status })
      .whereIn('id', filesUpdate)

    const divisionService = await DivisionService.getDivision(
      {
        bookId: bookComponent.bookId,
        label: 'body',
      },
      this.trx,
    )

    const orderService = new BookComponentOrder(divisionService)
    await orderService.orderBy()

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
        conversionCompleted: {
          id: this.bookComponent.id,
          title: this.bookComponent.title,
          status: this.bookComponent.status,
          updated: this.bookComponent.updated,
          bookId: this.bookComponent.bookId,
          divisionId: this.bookComponent.divisionId,
          bookComponentVersionId: this.bookComponent.bookComponentVersionId,
          componentType: this.bookComponent.componentType,
          metadata: {
            chapter_number: this.bookComponent.metadata.chapter_number,
            filename: this.bookComponent.metadata.filename,
          },
        },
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
