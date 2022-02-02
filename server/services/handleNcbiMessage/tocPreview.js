/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { NcbiNotificationMessage, Toc } = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const { Chapter } = require('..')

class TocPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    const { bcmsId, options } = await NcbiNotificationMessage.query(
      this.trx,
    ).findOne({ jobId: this.notification.data.id })

    let status = this.notification.hasErrors() ? 'loading-errors' : 'preview'

    if (options && options.release === true) {
      status = this.notification.hasErrors() ? 'publish-failed' : 'published'
    }

    const toc = await Toc.query(this.trx)
      .findOne({
        alias: bcmsId,
      })
      .throwIfNotFound()

    toc.metadata.url = this.notification.data.url

    const updateData = {
      metadata: toc.metadata,
    }

    if (status === 'published') {
      updateData.publishedDate = new Date().toISOString()
    }

    this.toc = await Toc.query(this.trx)
      .patch(updateData)
      .findOne({ id: toc.id })
      .returning('*')

    const chapterUpdate = new Chapter({
      status,
      toc: this.toc,
      transaction: this.trx,
    })

    await chapterUpdate.executeCommand('updateStatus')

    if (this.toc) {
      pubsub.publish(`${CONVERSION_COMPLETED}.${this.toc.bookId}`, {
        conversionCompleted: {
          id: this.toc.id,
          title: this.toc.title,
          status: this.toc.status,
          updated: this.toc.updated,
          bookId: this.toc.bookId,
          collectionId: this.toc.collectionId,
          metadata: {
            url: this.toc.metadata.url,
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

module.exports = TocPreview
