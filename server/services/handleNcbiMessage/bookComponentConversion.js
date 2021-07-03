/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  Errors,
  NcbiNotificationMessage,
  BookComponent,
} = require('@pubsweet/models')

const pick = require('lodash/pick')
const { pubsubManager } = require('pubsweet-server')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const HandleNcbiMessage = require('./handleNcbiMessage')
const Chapter = require('../CommandService/chapterCommands/chapter')
const PreviewCreate = require('../bookComponent/previewCreate')

const notify = require('../notify')

const { getPubsub } = pubsubManager

const logger = getRawLogger()

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class BookComponentConversion extends HandleNcbiMessage {
  remoteFolderPath = '/convert/word/out'
  async handleMessage() {
    const pubsub = await getPubsub()

    const parsedData = await this.extractDatafromConvertedFile()

    const { bookComponentId } = await NcbiNotificationMessage.query().findOne({
      jobId: this.notification.data.id,
    })

    const {
      bookId,
      metadata,
      ownerId,
      title,
      componentType,
    } = await BookComponent.query().findOne({
      id: bookComponentId,
    })

    const chapter = parsedData
      ? new Chapter({
          abstract: parsedData.metadata.abstract,
          componentType: parsedData.type,
          files: await this.transformFiles(this.notification.data.id, ownerId),
          id: bookComponentId,
          metadata: {
            ...parsedData.metadata,
            book_component_id: parsedData.id,
            date_created: await parsedData.metadata.date_created,
            date_updated: await parsedData.metadata.date_updated,
            fileId: metadata.fileId,
            filename: metadata.filename,
            section_titles: (
              (parsedData.body || parsedData.namedBookPartBody || {}).section ||
              []
            ).map(sec => sec.title),
          },
          status: this.notification.hasErrors() ? 'error' : 'converting',
          title: parsedData.metadata.title,
        })
      : new Chapter({
          id: bookComponentId,
          metadata,
          title,
          abstract: metadata.abstract,
          componentType,
          status: this.notification.hasErrors() ? 'error' : 'converting',
        })

    const createdBookComponent = await chapter.executeCommand('update')

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      id: createdBookComponent.id,
    })

    if (!this.notification.hasErrors()) {
      logger.kafka(`Start Preview job id: ${this.notification.data.id}`)
      const previewCreate = new PreviewCreate(createdBookComponent)
      await previewCreate.start()
      logger.kafka(`Preview has ended job id: ${this.notification.data.id}`)
    }

    await this.logErrors(this.notification.data, createdBookComponent)

    notify('errors', {
      bookComponentId,
      bookComponentTitle: title,
      errors: this.notification.data.notices,
      ownerId,
      type: 'conversion',
    })
  }

  // eslint-disable-next-line class-methods-use-this
  async logErrors(data = [], bookComponent) {
    if (bookComponent) {
      logger.kafka(
        `Start saving Errors for BookComponent id: ${bookComponent.id} `,
      )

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

      logger.kafka(`Errors Saved for BookComponent id: ${bookComponent.id} `)
    }
  }
}

module.exports = BookComponentConversion
