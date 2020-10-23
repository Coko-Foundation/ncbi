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
const pick = require('lodash/pick')
const InputMessage = require('../ncbiConnectionManager/inputMessage')

class BookComponentPreview extends InputMessage {
  async handleMessage() {
    const bookComponents = []
    for (const val of this.notifications) {
      console.log(val, 'notification')

      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          job_id: val.data.package_id,
        },
      )

      const bookComponent = await BookComponent.query().findOne({
        id: bookComponentId,
      })

      console.log(bookComponent, 'bookComponent')
      const bookComponentLatestVersion = await BookComponentVersion.query()
        .findOne({
          bookComponentId: bookComponent.bookComponentVersionId,
        })
        .orderBy('created', 'desc')

      console.log(bookComponentLatestVersion, 'bookComponentLatestVersion')
      if (!val.hasErrors()) {
        bookComponent.metadata.url = val.data.url
        bookComponentLatestVersion.metadata.url = val.data.url

        await BookComponent.query()
          .patch({
            status: val.hasErrors() ? 'error' : 'preview',
            metadata: bookComponent.metadata,
          })
          .findOne({ id: bookComponentId })

        await BookComponentVersion.query()
          .patch({
            status: val.hasErrors() ? 'error' : 'preview',
            metadata: bookComponentLatestVersion.metadata,
          })
          .findOne({ id: bookComponentLatestVersion.id })
      } else {
        this.logErrors(val.data.notices, bookComponentLatestVersion)
      }

      bookComponents.push({ bookComponent, jobId: val.data.package_id })
    }
    console.log(bookComponents, 'return bookComponents')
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
              'category',
              'name',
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
