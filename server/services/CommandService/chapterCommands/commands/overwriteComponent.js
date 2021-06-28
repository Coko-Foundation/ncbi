const pick = require('lodash/pick')

const {
  BookComponent,
  // BookComponentVersion,
  BookComponentFile,
  File,
} = require('@pubsweet/models')

class OverwriteCommand {
  constructor({
    bookComponent,
    fileId,
    ownerId,
    filename,
    latestBookComponentFile,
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
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Overwrite Command'
  }

  async run() {
    const bookComponent = new BookComponent(this.data)

    try {
      const updatedBookComponent = await bookComponent.save()

      // let bookComponentVersions = await BookComponentVersion.query()
      //   .where({
      //     bookComponentId: updatedBookComponent.bookComponentVersionId,
      //   })
      //   .orderBy('created', 'desc')

      const created = new Date().toISOString()

      // bookComponentVersions = bookComponentVersions.find(
      //   bc =>
      //     bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
      //     this.data.metadata.filename.replace(/\.[^/.]+$/, ''),
      // )

      // await BookComponentVersion.query()
      //   .patch({
      //     metadata: updatedBookComponent.metadata,
      //     created,
      //   })
      //   .findOne({
      //     id: bookComponentVersions.id,
      //   })
      //   .orderBy('created', 'desc')
      //   .returning('*')

      BookComponentFile.query()
        .patch({
          created,
          fileId: updatedBookComponent.metadata.fileId,
          ownerId: this.data.ownerId,
        })
        .findOne({ id: this.latestBookComponentFile[0].id })

      await File.query()
        .delete()
        .findOne({ id: this.latestBookComponentFile[0].fileId })

      return updatedBookComponent
    } catch (e) {
      throw new Error(e)
    }
  }
}

module.exports = OverwriteCommand
