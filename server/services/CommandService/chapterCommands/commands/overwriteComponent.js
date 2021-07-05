const pick = require('lodash/pick')

const { BookComponent, BookComponentFile, File } = require('@pubsweet/models')

class OverwriteCommand {
  constructor({
    bookComponent,
    fileId,
    ownerId,
    filename,
    latestBookComponentFile,
    transaction,
  }) {
    this.data = {
      ...bookComponent,
      metadata: {
        ...pick(bookComponent, ['metadata']).metadata,
        fileId,
        filename,
      },
      ownerId,
    }

    this.latestBookComponentFile = latestBookComponentFile

    this.oldFileId = bookComponent.metadata.fileId

    this.transaction = transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Overwrite Command'
  }

  async run() {
    const bookComponent = new BookComponent(this.data)

    try {
      const updatedBookComponent = await bookComponent.save()

      BookComponentFile.query(this.transaction)
        .patch({
          created: new Date().toISOString(),
          fileId: updatedBookComponent.metadata.fileId,
          ownerId: this.data.ownerId,
        })
        .findOne({ id: this.latestBookComponentFile[0].id })

      await File.query(this.transaction)
        .delete()
        .findOne({ id: this.latestBookComponentFile[0].fileId })

      return updatedBookComponent
    } catch (e) {
      throw new Error(e)
    }
  }
}

module.exports = OverwriteCommand
