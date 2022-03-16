const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const { pubsubManager } = require('pubsweet-server')

const { flatten } = require('lodash')
const HandleNcbiMessage = require('./handleNcbiMessage')
const Chapter = require('../CommandService/chapterCommands/chapter')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class BookComponentConversion extends HandleNcbiMessage {
  remoteFolderPath = '/convert/word/out'
  async handleMessage() {
    const pubsub = await getPubsub()

    const parsedData = await this.extractDatafromConvertedFile()

    const { bcmsId } = await NcbiNotificationMessage.query(this.trx)
      .findOne({
        jobId: this.notification.data.id,
      })
      .throwIfNotFound()

    const {
      id,
      bookId,
      metadata,
      ownerId,
      title,
      componentType,
      abstract,
    } = await BookComponent.query(this.trx)
      .findOne({ alias: bcmsId })
      .throwIfNotFound()

    const book = await Book.query(this.trx)
      .findOne({ id: bookId })
      .throwIfNotFound()

    const status = book.workflow === 'pdf' ? 'tagging' : 'converting'

    let allAuthors = null
    let allEditors = null
    let allCollab = null

    if (parsedData && parsedData.metadata.contributors) {
      // We need to combine authors, editors and collaborativeAuthors from across
      // possible multiple contrib-groups into one flat set
      //
      allAuthors = flatten(
        parsedData.metadata.contributors.map(cg => cg.author),
      )

      allEditors = flatten(
        parsedData.metadata.contributors.map(cg => cg.editor),
      )

      allCollab = flatten(
        parsedData.metadata.contributors.map(cg => cg.collaborativeAuthors),
      )
    }

    const chapter = parsedData
      ? new Chapter({
          transaction: this.trx,
          abstract: parsedData.metadata.abstract
            ? parsedData.metadata.abstract.text
            : '',
          componentType: parsedData.type,
          files: await this.transformFiles(this.notification.data.id, ownerId),
          id,
          metadata: {
            ...metadata,
            abstractId: parsedData.metadata.abstract
              ? parsedData.metadata.abstract.id
              : null,
            abstractTitle: parsedData.metadata.abstract
              ? parsedData.metadata.abstract.title
              : null,
            book_component_id: parsedData.id,
            date_created: await parsedData.metadata.date_created,
            date_updated: await parsedData.metadata.date_updated,
            date_revised: await parsedData.metadata.date_revised,
            date_publication: await parsedData.metadata.date_publication,
            date_publication_format: await parsedData.metadata
              .date_publication_format,
            fileId: metadata.fileId,
            filename: metadata.filename,
            section_titles: (
              (parsedData.body || parsedData.namedBookPartBody || {}).section ||
              []
            ).map(sec => sec.title),
            section_details: (
              (parsedData.body || parsedData.namedBookPartBody || {}).section ||
              []
            ).map(sec => ({ id: sec.id, title: sec.title, label: sec.label })),
            sub_title: parsedData.metadata.sub_title || metadata.sub_title,
            alt_title: parsedData.metadata.alt_title || metadata.alt_title,
            chapter_number:
              parsedData.metadata.chapter_number || metadata.chapter_number,
            /// Use the flatten sets from above
            collaborativeAuthors: allCollab || metadata.collaborativeAuthors,
            author: allAuthors || metadata.author,
            editor: allEditors || metadata.editor,
            hideInTOC: parsedData.metadata.hideInTOC || metadata.hideInTOC,
          },
          status: this.notification.hasErrors() ? 'conversion-errors' : status,
          title: parsedData.metadata.title,
        })
      : new Chapter({
          transaction: this.trx,
          id,
          metadata,
          title,
          abstract,
          componentType,
          status: this.notification.hasErrors() ? 'conversion-errors' : status,
        })

    this.bookComponent = await chapter.executeCommand('update')

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      conversionCompleted: {
        id: this.bookComponent.id,
        title: this.bookComponent.title,
        status: this.bookComponent.status,
        updated: this.bookComponent.updated,
        bookId,
        divisionId: this.bookComponent.divisionId,
        bookComponentVersionId: this.bookComponent.bookComponentVersionId,
        componentType: this.bookComponent.componentType,
        metadata: {
          chapter_number: this.bookComponent.metadata.chapter_number,
          filename: this.bookComponent.metadata.filename,
        },
      },
    })

    return {
      bookComponent: this.bookComponent,
      error: this.notification.hasErrors(),
      notification: this.notification,
    }
  }
}

module.exports = BookComponentConversion
