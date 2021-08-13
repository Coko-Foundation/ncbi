/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  BookComponent,
  BookComponentFile,
  SourceConvertedFile,
  Book,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const HandleNcbiMessage = require('./handleNcbiMessage')
const Chapter = require('../CommandService/chapterCommands/chapter')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class BookComponentConversion extends HandleNcbiMessage {
  remoteFolderPath = '/convert/word/out'
  async handleMessage() {
    const pubsub = await getPubsub()

    const parsedData = await this.extractDatafromConvertedFile()

    const { bookComponentId } = await NcbiNotificationMessage.query(
      this.trx,
    ).findOne({
      jobId: this.notification.data.id,
    })

    const {
      bookId,
      metadata,
      ownerId,
      title,
      componentType,
    } = await BookComponent.query(this.trx).findOne({
      id: bookComponentId,
    })

    const chapter = parsedData
      ? new Chapter({
          transaction: this.trx,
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
          status: this.notification.hasErrors()
            ? 'conversion-errors'
            : 'converting',
          title: parsedData.metadata.title,
        })
      : new Chapter({
          transaction: this.trx,
          id: bookComponentId,
          metadata,
          title,
          abstract: metadata.abstract,
          componentType,
          status: this.notification.hasErrors()
            ? 'conversion-errors'
            : 'converting',
        })

    this.bookComponent = await chapter.executeCommand('update')

    await this.updateStatus()

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      id: this.bookComponent.id,
    })

    return {
      bookComponent: this.bookComponent,
      error: this.notification.hasErrors(),
      notification: this.notification,
    }
  }

  async updateStatus() {
    // update source files
    const latestSource = await BookComponent.latestComponentFiles(
      this.bookComponent,
      'source',
      this.trx,
    )

    await BookComponentFile.query(this.trx)
      .patch({ status: this.bookComponent.status })
      .whereIn(
        'id',
        latestSource.map(ls => ls.id),
      )

    if (this.extract.filesCategory[this.notification.data.id].convertedFile) {
      const latestConverted = await BookComponentFile.query(this.trx).findOne({
        bookComponentId: this.bookComponent.id,
        fileId: this.extract.filesCategory[this.notification.data.id]
          .convertedFile.id,
        category: 'converted',
      })

      await SourceConvertedFile.query(this.trx).insert(
        latestSource.map(source => ({
          sourceId: source.id,
          convertedId: latestConverted.id,
        })),
      )
    }

    const book = await Book.query(this.trx).findOne({
      id: this.bookComponent.bookId,
    })

    await book.updateStatus(this.trx)
  }
}

module.exports = BookComponentConversion
