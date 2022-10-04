const pick = require('lodash/pick')

const { Book, FileVersion, File } = require('@pubsweet/models')

class OverwriteCommand {
  constructor({
    object,
    fileId,
    ownerId,
    filename,
    latestBookFile,
    transaction,
  }) {
    this.data = {
      ...object,
      status: 'new-upload',
      metadata: {
        ...pick(object, ['metadata']).metadata,
        fileId,
        filename,
      },
      ownerId,
    }

    this.latestBookFile = latestBookFile

    this.oldFileId = object.metadata.fileId

    this.transaction = transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Overwrite Command'
  }

  async validate() {
    const [sourceFile] = await Book.latestComponentFiles(
      this.data,
      'source',
      this.transaction,
    )

    const [convertedFile] = await Book.latestComponentFiles(
      this.data,
      'converted',
      this.transaction,
    )

    return !(
      ((sourceFile && sourceFile.status === 'loading-preview') ||
        (sourceFile && sourceFile.status === 'converting') ||
        (convertedFile && convertedFile.status === 'loading-preview') ||
        (convertedFile && convertedFile.status === 'converting')) &&
      this.previousStatus === 'in-review'
    )
  }

  async run() {
    const updatedBook = await Book.query(this.transaction).patchAndFetchById(
      this.data.id,
      {
        ...this.data,
        publishedDate: this.data.publishedDate
          ? new Date(this.data.publishedDate).toISOString()
          : null,
      },
    )

    await FileVersion.query(this.transaction)
      .patch({
        created: new Date().toISOString(),
        fileId: updatedBook.metadata.fileId,
        ownerId: this.data.ownerId,
      })
      .findOne({ id: this.latestBookFile[0].id })

    await File.query(this.transaction)
      .delete()
      .findOne({ id: this.latestBookFile[0].fileId })

    return updatedBook
  }
}

module.exports = OverwriteCommand
