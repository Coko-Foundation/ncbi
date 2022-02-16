/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')
const { model: Events } = require('../events/eventService')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const notify = require('../notify')

const DivisionService = require('../division/divisionService')
const BookComponentOrder = require('../bookComponent/bookComponentOrder')

const { Chapter } = require('..')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    const { bcmsId, options } = await NcbiNotificationMessage.query(
      this.trx,
    ).findOne({ jobId: this.notification.data.id })

    let status = this.notification.hasErrors() ? 'loading-errors' : 'preview'

    if (options && options.release === true) {
      status = this.notification.hasErrors() ? 'publish-failed' : 'published'
    }

    const bookComponent = await BookComponent.query(this.trx)
      .findOne({
        alias: bcmsId,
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
      .patch({
        status: this.notification.hasErrors() ? 'loading-errors' : 'preview',
        metadata: bookComponent.metadata,
      })
      .findOne({ id: bookComponent.id })
      .returning('*')

    const chapterUpdate = new Chapter({
      status,
      bookComponent,
      transaction: this.trx,
    })

    await chapterUpdate.executeCommand('updateStatus')

    this.bookComponent = await BookComponent.query(this.trx).findOne({
      id: bookComponent.id,
    })

    const divisionService = await DivisionService.getDivision(
      {
        bookId: bookComponent.bookId,
        label: 'body',
      },
      this.trx,
    )

    const orderService = new BookComponentOrder(divisionService)
    await orderService.orderBy()

    if (status === 'published') {
      notify('bookComponentPublished', {
        id: bookComponent.id,
        title: bookComponent.title,
      })

      const bookUpdated = await Book.query(this.trx).findOne({
        id: this.bookComponent.bookId,
      })

      Events.notify('published', {
        data: [this.bookComponent],
        domains: [bookUpdated.alias],
        user: this.bookComponent.ownerId,
      })
    } else if (status === 'preview') {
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
