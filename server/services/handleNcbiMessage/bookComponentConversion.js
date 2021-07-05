/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { NcbiNotificationMessage, BookComponent } = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const HandleNcbiMessage = require('./handleNcbiMessage')
const Chapter = require('../CommandService/chapterCommands/chapter')
const PreviewCreate = require('../bookComponent/previewCreate')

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

    this.bookComponent = await chapter.executeCommand('update')

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      id: this.bookComponent.id,
    })

    if (!this.notification.hasErrors()) {
      logger.kafka(`Start Preview job id: ${this.notification.data.id}`)
      const previewCreate = new PreviewCreate(this.bookComponent)
      await previewCreate.start()
      logger.kafka(`Preview has ended job id: ${this.notification.data.id}`)
    }
  }
}

module.exports = BookComponentConversion
