/* eslint-disable no-return-await */
const { pubsubManager } = require('pubsweet-server')

const { BookComponent } = require('@pubsweet/models')

const { getPubsub } = pubsubManager

const bookPartWrapper = require('../xmlBaseModel/bookPartWrapper')

const { Chapter } = require('..')

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

class ChapterProcessed {
  constructor(workflow, notification) {
    this.type = 'chapter'
    this.notification = notification
    this.workflow = workflow
    this.id = notification.notification.objectId

    this.parser = bookPartWrapper
  }

  get remoteFolderPath() {
    if (this.workflow.remoteFolderPath) return this.workflow.remoteFolderPath
    return `/convert/${this.workflow.type}/chapter/out`
  }

  async update(parsedData, transaction) {
    const {
      id,
      metadata,
      ownerId,
      title,
      componentType,
      abstract,
    } = await BookComponent.query(transaction)
      .findOne({ id: this.id })
      .throwIfNotFound()

    const chapter = parsedData
      ? new Chapter({
          transaction,
          abstract: parsedData.metadata.abstract
            ? parsedData.metadata.abstract.text
            : '',
          componentType: parsedData.type,
          files: parsedData.files.map(file => ({ ...file, ownerId })),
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
            collaborativeAuthors: metadata.collaborativeAuthors,
            author: metadata.author,
            editor: metadata.editor,
            hideInTOC: parsedData.hideInTOC || metadata.hideInTOC,
          },
          status: parsedData.status,
          title: parsedData.metadata.title,
        })
      : new Chapter({
          transaction,
          id,
          metadata,
          title,
          abstract,
          componentType,
          status: parsedData.status,
        })

    const bc = await chapter.executeCommand('update')
    await this.sendEvent(bc)
    return bc
  }

  // eslint-disable-next-line class-methods-use-this
  async sendEvent({
    id,
    title,
    bookId,
    status,
    updated,
    divisionId,
    bookComponentVersionId,
    componentType,
    metadata,
  }) {
    const pubsub = await getPubsub()

    pubsub.publish(`${CONVERSION_COMPLETED}.${bookId}`, {
      conversionCompleted: {
        id,
        title,
        status,
        updated,
        bookId,
        divisionId,
        bookComponentVersionId,
        componentType,
        metadata: {
          chapter_number: metadata.chapter_number,
          filename: metadata.filename,
        },
      },
    })
  }
}

module.exports = ChapterProcessed
