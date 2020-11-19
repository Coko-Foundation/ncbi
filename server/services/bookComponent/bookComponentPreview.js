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
} = require('@pubsweet/models')
const {
  logger: { getRawLogger },
} = require('@coko/server')
const { pubsubManager } = require('pubsweet-server')

const pick = require('lodash/pick')
const InputMessage = require('../ncbiConnectionManager/inputMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const logger = getRawLogger()

class BookComponentPreview extends InputMessage {
  async handleMessage() {
    const pubsub = await getPubsub()
    const bookComponents = []
    for (const val of this.notifications) {
      logger.kafka(
        `Parsed Message data: ${JSON.stringify(val)} job id: ${
          val.data.package_id
        }`,
      )
      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          job_id: val.data.package_id,
        },
      )

      const bookComponent = await BookComponent.query().findOne({
        id: bookComponentId,
      })

      const bookComponentLatestVersion = await BookComponentVersion.query()
        .findOne({
          bookComponentId: bookComponent.bookComponentVersionId,
        })
        .orderBy('created', 'desc')

      let updatedBookComponent = null
      if (!val.hasErrors()) {
        bookComponent.metadata.url = val.data.url
        bookComponentLatestVersion.metadata.url = val.data.url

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

        await BookComponentVersion.query()
          .patch({
            status: val.hasErrors() ? 'error' : 'preview',
            metadata: bookComponentLatestVersion.metadata,
          })
          .findOne({ id: bookComponentLatestVersion.id })
      } else {
        logger.kafka(
          `Notification data has errors job id: ${val.data.package_id}`,
        )
        this.logErrors(val.data.notices, bookComponentLatestVersion)
      }

      bookComponents.push({ bookComponent, jobId: val.data.package_id })

      if (updatedBookComponent) {
        pubsub.publish(
          `${CONVERSION_COMPLETED}.${updatedBookComponent.bookId}`,
          updatedBookComponent,
        )
      }
    }

    return bookComponents
  }

  // eslint-disable-next-line class-methods-use-this
  async logErrors(notices, bookComponentLatestVersion) {
    if (bookComponentLatestVersion) {
      await Errors.query().insert(
        notices.map(notice =>
          Object.assign(
            pick(notice, [
              'assignee',
              'notice_type_name',
              'error_type',
              'severity',
              'message',
            ]),
            {
              bookComponentId:
                bookComponentLatestVersion.bookComponentVersionId,
              bookComponentVersionId: bookComponentLatestVersion.id,
            },
          ),
        ),
      )
    }
  }
}

module.exports = BookComponentPreview
