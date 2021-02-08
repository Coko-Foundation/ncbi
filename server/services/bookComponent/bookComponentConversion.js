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

    for (const val of this.notifications) {
      const parsedData = await this.extractDatafromConvertedFile(val)

      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          job_id: val.data.job_id,
        },
      )

      const { bookId, metadata, ownerId } = await BookComponent.query().findOne(
        {
          id: bookComponentId,
        },
      )

      const chapter = parsedData
        ? new Chapter({
            abstract: parsedData.metadata.abstract,
            componentType: parsedData.type,
            files: await this.transformFiles(val.data.job_id, ownerId),
            id: bookComponentId,
            metadata: {
              ...parsedData.metadata,
              book_component_id: parsedData.id,
              date_created: await parsedData.metadata.date_created,
              date_updated: await parsedData.metadata.date_updated,
              fileId: metadata.fileId,
              filename: metadata.filename,
              section_titles: (
                (parsedData.body || parsedData.namedBookPartBody || {})
                  .section || []
              ).map(sec => sec.title),
            },
            status: val.hasErrors() ? 'error' : 'converting',
            title: parsedData.metadata.title,
          })
        : new Chapter({
            id: bookComponentId,
            status: val.hasErrors() ? 'error' : 'converting',
          })

      const createdBookComponent = await chapter.executeCommand('update')

      pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
        id: createdBookComponent.id,
      })

      if (!val.hasErrors()) {
        logger.kafka(`Start Preview job id: ${val.data.job_id}`)
        const previewCreate = new PreviewCreate(createdBookComponent)
        await previewCreate.start()
        logger.kafka(`Preview has ended job id: ${val.data.job_id}`)
      }

      await this.logErrors(val.data.notices, createdBookComponent)
    }
  }

  async extractDatafromConvertedFile(val) {
    let parsedData = null

    try {
      const { source } = this.files[val.data.job_id].convertedFile
      parsedData = new BookPart(source.toString())

      logger.kafka(
        `Parsed Message ${JSON.stringify(parsedData)} job id: ${
          val.data.job_id
        }`,
      )
    } catch (e) {
      console.log(e)
      parsedData = null
    }

    return parsedData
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
          Object.assign(pick(notice, ['assignee', 'severity', 'message']), {
            noticeTypeName: notice.notice_type_name,
            errorType: notice.error_type,
            bookComponentId: bookComponent.id,
            bookComponentVersionId: fileVersion.id,
          }),
        ),
      )

      logger.kafka(`Errors Saved for BookComponent id: ${bookComponent.id} `)
    }
  }

  async transformFiles(id, ownerId) {
    return [
      {
        bookComponentId: null,
        category: 'converted',
        fileId: this.files[id].convertedFile.id,
        ownerId,
      },
      ...this.files[id].supportFiles.map(support => ({
        bookComponentId: null,
        category: support.category,
        fileId: support.id,
        ownerId,
      })),
      ...this.files[id].imageFiles.map(image => ({
        bookComponentId: null,
        category: image.category,
        fileId: image.id,
        ownerId,
      })),
    ]
  }
}

module.exports = BookComponentConversion
