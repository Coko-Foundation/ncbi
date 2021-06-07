/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  Errors,
  NcbiNotificationMessage,
  BookComponentVersion,
  BookComponent,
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

      const bookComponent = await BookComponent.query().findOne({
        id: bookComponentId,
      })

      const bookComponentLatestVersion = await BookComponentVersion.query().where(
        {
          bookComponentId: bookComponent.bookComponentVersionId,
        },
      )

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

      await Promise.all(
        bookComponentLatestVersion.map(async lv => {
          // eslint-disable-next-line no-param-reassign
          lv.metadata.url = val.data.url
          return await BookComponentVersion.query()
            .patch({
              status: val.hasErrors() ? 'error' : 'preview',
              metadata: lv.metadata,
            })
            .findOne({ id: lv.id })
        }),
      )

      // Update Book status if necessary
      const book = await Book.query().findOne({ id: bookComponent.bookId })
      await book.updateStatus()

      if (val.hasErrors()) {
        logger.kafka(`Notification data has errors job id: ${val.data.id}`)

        this.logErrors(val.data, bookComponentLatestVersion)

        notify('errors', {
          bookComponentId: bookComponent.id,
          bookComponentTitle: bookComponent.title,
          errors: val.data.notices,
          ownerId: bookComponent.ownerId,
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
  async logErrors(data = [], bookComponentLatestVersion) {
    if (bookComponentLatestVersion) {
      await Errors.query().insert(
        data.notices.map(notice =>
          Object.assign(pick(notice, ['assignee', 'severity', 'message']), {
            noticeTypeName: notice.notice_type_name,
            errorType: notice.error_type,
            bookComponentId: bookComponentLatestVersion.bookComponentVersionId,
            bookComponentVersionId: bookComponentLatestVersion.id,
            jobId: data.id,
          }),
        ),
      )
    }
  }
}

module.exports = BookComponentPreview
