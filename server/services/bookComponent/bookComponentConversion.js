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
const { pubsubManager } = require('pubsweet-server')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const InputMessage = require('../ncbiConnectionManager/inputMessage')
const BookPart = require('../xmlBaseModel/bookPart')
const Chapter = require('../ChapterService/chapter')
const PreviewCreate = require('./previewCreate')

const { getPubsub } = pubsubManager

const logger = getRawLogger()

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class BookComponentConversion extends InputMessage {
  async handleMessage() {
    const pubsub = await getPubsub()
    const bookComponents = []

    for (const val of this.notifications) {
      let parsedData = {}
      const { source } = this.files[val.data.job_id].convertedFile

      try {
        parsedData = new BookPart(source.toString())
        logger.kafka(
          `Parsed Message ${JSON.stringify(parsedData)} job id: ${
            val.data.job_id
          }`,
        )
      } catch (e) {
        console.log(e)
      }

      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          job_id: val.data.job_id,
        },
      )

      const { bookId, metadata } = await BookComponent.query().findOne({
        id: bookComponentId,
      })

      let createdBookComponent = null

      if (parsedData) {
        const chapter = new Chapter({
          abstract: parsedData.metadata.abstract,
          componentType: parsedData.type,
          files: await this.transformFiles(val.data.job_id),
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
          status: val.hasErrors() ? 'error' : 'converting',
          title: parsedData.metadata.title,
        })

        createdBookComponent = await chapter.executeCommand('update')

        if (!val.hasErrors()) {
          logger.kafka(`Start Preview job id: ${val.data.job_id}`)
          const previewCreate = new PreviewCreate(createdBookComponent)
          await previewCreate.start()
          logger.kafka(`Preview has ended job id: ${val.data.job_id}`)
        }

        this.logErrors(val.data.notices, createdBookComponent)
      }

      bookComponents.push({
        bookComponent: parsedData ? createdBookComponent : null,
        jobId: val.data.job_id,
      })

      if (createdBookComponent) {
        pubsub.publish(
          `${CONVERSION_COMPLETED}.${bookId}`,
          createdBookComponent,
        )
      }
    }

    return bookComponents
  }

  // eslint-disable-next-line class-methods-use-this
  async logErrors(notices = [], bookComponent) {
    if (bookComponent) {
      const fileVersion = await BookComponentVersion.query()
        .findOne({
          bookComponentId: bookComponent.bookComponentVersionId,
        })
        .orderByRaw('book_component_version.version_name::int desc')

      logger.kafka(
        `Start saving Errors for BookComponent id: ${bookComponent.id} `,
      )
      await Errors.query().insert(
        notices.map(notice =>
          Object.assign(
            pick(notice, [
              'assignee',
              'error_type',
              'notice_type_name',
              'severity',
              'message',
            ]),
            {
              bookComponentId: bookComponent.id,
              bookComponentVersionId: fileVersion.id,
            },
          ),
        ),
      )
      logger.kafka(`Errors Saved for BookComponent id: ${bookComponent.id} `)
    }
  }

  async transformFiles(id) {
    return [
      {
        bookComponentId: null,
        category: 'converted',
        fileId: this.files[id].convertedFile.id,
      },
      ...this.files[id].supportFiles.map(support => ({
        bookComponentId: null,
        category: support.category,
        fileId: support.id,
      })),
      ...this.files[id].imageFiles.map(image => ({
        bookComponentId: null,
        category: image.category,
        fileId: image.id,
      })),
    ]
  }
}

module.exports = BookComponentConversion
