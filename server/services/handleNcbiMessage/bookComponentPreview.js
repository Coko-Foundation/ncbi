/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  Errors,
  NcbiNotificationMessage,
  BookComponent,
  BookComponentFile,
  Book,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { pubsubManager } = require('pubsweet-server')

const pick = require('lodash/pick')
const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const logger = getRawLogger()
const notify = require('../notify')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    for (const val of this.notifications) {
      logger.kafka(
        `Parsed Message data: ${JSON.stringify(val)} job id: ${val.data.id}`,
      )

      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          jobId: val.data.id,
        },
      )

      const bookComponent = await BookComponent.query()
        .findOne({
          id: bookComponentId,
        })
        .throwIfNotFound()

      let updatedBookComponent = null

      bookComponent.metadata.url = val.data.url

      let { status } = bookComponent

      if (bookComponent.status !== 'in-review') {
        status = val.hasErrors() ? 'error' : 'preview'
      }

      updatedBookComponent = await BookComponent.query()
        .patch({
          status,
          metadata: bookComponent.metadata,
        })
        .findOne({ id: bookComponentId })
        .returning('*')

      // Update ConvertedFile
      const bookComponentFile = await BookComponentFile.query()
        .select(['*'])
        .distinctOn('parent_id')
        .where({
          bookComponentId,
        })
        .orderByRaw('parent_id, created desc')

      await BookComponentFile.query()
        .patch({
          status: val.hasErrors() ? 'error' : 'preview',
        })
        .whereIn(
          'id',
          bookComponentFile.map(bcf => bcf.id),
        )

      // Update Book status if necessary
      const book = await Book.query().findOne({ id: bookComponent.bookId })
      await book.updateStatus()

      if (val.hasErrors()) {
        logger.kafka(`Notification data has errors job id: ${val.data.id}`)

        this.logErrors(val.data, updatedBookComponent)

        notify('errors', {
          bookComponentId: updatedBookComponent.id,
          bookComponentTitle: updatedBookComponent.title,
          errors: val.data.notices,
          ownerId: updatedBookComponent.ownerId,
          type: 'preview',
        })
      } else {
        notify('previewGenerated', {
          bookComponentTitle: bookComponent.title,
          ownerId: bookComponent.ownerId,
        })
      }

      if (updatedBookComponent) {
        pubsub.publish(
          `${CONVERSION_COMPLETED}.${updatedBookComponent.bookId}`,
          { id: updatedBookComponent.id },
        )
      }
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async logErrors(data = [], bookComponent) {
    if (bookComponent) {
      if (data.status === 3 && data.notices.length === 0) {
        await Errors.query().insert({
          bookComponentId: bookComponent.id,
          jobId: data.id,
        })
      } else {
        await Errors.query().insert(
          data.notices.map(notice =>
            Object.assign(pick(notice, ['assignee', 'severity', 'message']), {
              noticeTypeName: notice.notice_type_name,
              errorType: notice.error_type,
              bookComponentId: bookComponent.id,
              jobId: data.id,
            }),
          ),
        )
      }
    }
  }
}

module.exports = BookComponentPreview
