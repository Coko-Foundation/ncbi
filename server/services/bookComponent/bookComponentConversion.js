/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { model: Errors } = require('ncbi-data-model/src/error')

const InputMessage = require('../ncbiConnectionManager/inputMessage')
const BookPart = require('../xmlBaseModel/bookPart')
const BookComponentService = require('./bookComponentService')
const PreviewCreate = require('../bookComponent/previewCreate')
const {
  model: NcbiNotificationMessage,
} = require('ncbi-data-model/src/ncbiNotificationMessage')

const pick = require('lodash/pick')
const { pubsubManager } = require('pubsweet-server')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class BookComponentConversion extends InputMessage {
  async handleMessage() {
    const pubsub = await getPubsub()
    const bookComponents = []
    for (const val of this.notifications) {
      let parsedData = {}
      const { source, name } = this.files[val.data.job_id].convertedFile
      try {
        parsedData = new BookPart(source.toString())
      } catch (e) {
        console.log(e)
      }

      const { bookComponentId } = await NcbiNotificationMessage.query().findOne(
        {
          job_id: val.data.job_id,
        },
      )

      const {
        model: { bookId, metadata },
      } = await BookComponentService.getBookComponent({
        id: bookComponentId,
      })

      let createdBookComponent = null
      if (parsedData) {
        createdBookComponent = await BookComponentService.CreateNewVersion({
          abstract: parsedData.metadata.abstract,
          bookId,
          componentType: parsedData.type,
          files: await this.transformFiles(bookComponentId, val.data.job_id),
          id: bookComponentId,
          metadata: {
            ...parsedData.metadata,
            book_component_id: parsedData.id,
            date_created: await parsedData.metadata.date_created,
            date_updated: await parsedData.metadata.date_updated,
            fileId: metadata.fileId,
            filename: name,
            section_titles: (
              (parsedData.body || parsedData.namedBookPartBody || {}).section ||
              []
            ).map(sec => sec.title),
          },
          status: val.hasErrors() ? 'error' : 'converting',
          title: parsedData.metadata.title,
        })

        if (!val.hasErrors()) {
          const previewCreate = new PreviewCreate(createdBookComponent)
          await previewCreate.start()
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
          createdBookComponent.model,
        )
      }
    }
    return bookComponents
  }

  // eslint-disable-next-line class-methods-use-this
  async logErrors(notices, bookComponentService) {
    if (bookComponentService) {
      const fileVersions = await bookComponentService.latestBookComponentVersion(
        {},
      )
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
              bookComponentId: bookComponentService.model.id,
              bookComponentVersionId: fileVersions.id,
            },
          ),
        ),
      )
    }
  }

  async transformFiles(bookComponentId, id) {
    const {
      model: { metadata },
    } = await BookComponentService.getBookComponent({ id: bookComponentId })

    return [
      {
        bookComponentId: null,
        category: 'source',
        fileId: metadata.fileId,
      },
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
