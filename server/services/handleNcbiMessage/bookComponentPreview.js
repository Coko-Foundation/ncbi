/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  BookComponent,
  BookComponentFile,
  Book,
  SourceConvertedFile,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const notify = require('../notify')

class BookComponentPreview extends HandleNcbiMessage {
  async handleMessage() {
    const pubsub = await getPubsub()

    const { bookComponentId } = await NcbiNotificationMessage.query(
      this.trx,
    ).findOne({
      jobId: this.notification.data.id,
    })

    const bookComponent = await BookComponent.query(this.trx)
      .findOne({
        id: bookComponentId,
      })
      .throwIfNotFound()

    // Find the latest ConvertedFile
    const [convertedFile] = await BookComponent.latestComponentFiles(
      bookComponent,
      'converted',
      this.trx,
    )

    let parsedData = {}
    let newTitle = ''
    let newAbstract = ''

    // Reparse latest converted file , if no errors received.

    // Update title , metadata, abstract from a re-parsing of the
    // latest Converted File.

    if (!this.notification.hasErrors()) {
      const fakedExtract = {}
      fakedExtract.filesCategory = {}

      fakedExtract.filesCategory[this.notification.data.id] = {}

      fakedExtract.filesCategory[
        this.notification.data.id
      ].convertedFile = convertedFile

      this.setExtract(fakedExtract)
      parsedData = await this.extractDatafromConvertedFile()

      // The actual fields we are updating
      bookComponent.metadata = {
        ...parsedData.metadata,
        book_component_id: parsedData.id,
        date_created: await parsedData.metadata.date_created,
        date_updated: await parsedData.metadata.date_updated,
        fileId: bookComponent.metadata.fileId,
        filename: bookComponent.metadata.filename,
        section_titles: (
          (parsedData.body || parsedData.namedBookPartBody || {}).section || []
        ).map(sec => sec.title),
        section_details: (
          (parsedData.body || parsedData.namedBookPartBody || {}).section || []
        ).map(sec => [{ id: sec.id, title: sec.title, label: sec.label }]),
      }

      bookComponent.metadata.url = this.notification.data.url

      newTitle = parsedData.metadata.title

      newAbstract = parsedData.metadata.abstract
        ? parsedData.metadata.abstract.text
        : ''
    } else {
      // We don't reparse on errors.

      bookComponent.metadata.url = this.notification.data.url
      // just the existing values
      newTitle = bookComponent.title
      newAbstract = bookComponent.abstract
    }

    this.bookComponent = await BookComponent.query(this.trx)
      .patch({
        status: this.notification.hasErrors() ? 'loading-errors' : 'preview',
        metadata: bookComponent.metadata,
        title: newTitle,
        abstract: newAbstract,
      })
      .findOne({ id: bookComponentId })
      .returning('*')

    const sourceFile = await SourceConvertedFile.query(this.transaction).where({
      convertedId: convertedFile.id,
    })

    let filesUpdate = (sourceFile || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([convertedFile.id])

    await BookComponentFile.query(this.trx)
      .patch({
        status: this.notification.hasErrors() ? 'loading-errors' : 'preview',
      })
      .whereIn('id', filesUpdate)

    // Update Book status if necessary
    const book = await Book.query(this.trx).findOne({
      id: bookComponent.bookId,
    })

    await book.updateStatus(this.trx)

    if (!this.notification.hasErrors()) {
      notify('previewGenerated', {
        bookComponentTitle: bookComponent.title,
        ownerId: bookComponent.ownerId,
      })
    }

    if (this.bookComponent) {
      pubsub.publish(`${CONVERSION_COMPLETED}.${this.bookComponent.bookId}`, {
        id: this.bookComponent.id,
      })
    }

    return {
      bookComponent: this.bookComponent,
      error: this.notification.hasErrors(),
      notification: this.notification,
    }
  }
}

module.exports = BookComponentPreview
