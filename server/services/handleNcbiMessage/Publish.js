/* eslint-disable no-this-before-super */
/* eslint-disable constructor-super */
const { merge } = require('lodash')

const {
  Events,
  Toc,
  Book,
  BookComponent,
  Division,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const { getPubsub } = pubsubManager

const notify = require('../notify')

const PreviewError = require('./error/PreviewError')
const TocError = require('./error/TocError')

const OrderService = require('../orderService/orderService')

const { TocService, Chapter, Domain } = require('..')

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class Publish {
  constructor(object, data, service, notification, appError) {
    this.object = object
    this.Service = service
    this.data = data
    this.notification = notification
    this.appError = appError
  }

  async handleMessage(transaction) {
    this.object = await this.object
      .$query(transaction)
      .patch(
        merge(
          {
            metadata: {
              ...this.object.metadata,
              url: this.notification.data.url,
            },
          },
          this.data,
        ),
      )
      .findOne({ id: this.object.id })
      .returning('*')

    const objectService = new this.Service({
      status: this.data.status,
      object: this.object,
      transaction,
    })

    await objectService.executeCommand('updateStatus')

    this.object = await this.object.$query(transaction).findOne({
      id: this.object.id,
    })

    if (this.object.type === 'bookComponent') {
      const division = await Division.query(transaction).findOne({
        bookId: this.object.bookId,
        label: 'body',
      })

      await OrderService.model(division, {
        transaction,
        exclude: itm => itm.componentType === 'part',
        deep: true,
      })
    }

    await this.appError.handleError(this.object, transaction)

    notify('bookComponentPublished', {
      id: this.object.id,
      title: this.object.title,
    })

    await this.sendEvent(this.object)
  }

  async triggerEvent() {
    const bookUpdated = await Book.query().findOne({
      id: this.object.bookId || this.object.id,
    })

    Events.notify(`${this.object.type}PublishEnd`, {
      data: [this.object],
      domains: [bookUpdated.alias],
      user: this.object.ownerId,
    })
  }

  // eslint-disable-next-line class-methods-use-this
  async sendEvent({
    id,
    title,
    bookId,
    status,
    updated,
    divisionId,
    bookComponentVersionId,
    componentType,
    metadata,
  }) {
    const pubsub = await getPubsub()

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      conversionCompleted: {
        id,
        title,
        status,
        updated,
        bookId,
        divisionId,
        bookComponentVersionId,
        componentType,
        metadata: {
          chapter_number: metadata.chapter_number,
          filename: metadata.filename,
        },
      },
    })
  }

  static async createChapterInstance(parsedNotification) {
    const { notification } = parsedNotification

    const data = {
      status: parsedNotification.hasErrors() ? 'publish-failed' : 'published',
      publishedDate: new Date().toISOString(),
    }

    const bookComponent = await BookComponent.query()
      .findOne({
        id: notification.objectId,
      })
      .throwIfNotFound()

    const appError = new PreviewError(parsedNotification)

    return new Publish(
      bookComponent,
      data,
      Chapter,
      parsedNotification,
      appError,
    )
  }

  static async createWholeBookInstance(parsedNotification) {
    const { notification } = parsedNotification

    const data = {
      status: parsedNotification.hasErrors() ? 'publish-failed' : 'published',
      publishedDate: new Date().toISOString(),
    }

    const book = await Book.query()
      .findOne({
        id: notification.objectId,
      })
      .throwIfNotFound()

    const appError = new PreviewError(parsedNotification)

    return new Publish(book, data, Domain, parsedNotification, appError)
  }

  static async createTocInstance(parsedNotification) {
    const { notification } = parsedNotification

    const data = {
      status: parsedNotification.hasErrors() ? 'publish-failed' : 'published',
      publishedDate: new Date().toISOString(),
    }

    const toc = await Toc.query()
      .findOne({
        id: notification.objectId,
      })
      .throwIfNotFound()

    const appError = new TocError(parsedNotification)

    return new Publish(toc, data, TocService, parsedNotification, appError)
  }
}

module.exports = Publish
