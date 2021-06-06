const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  File,
} = require('@pubsweet/models')

class OverwriteCommand {
  constructor(data) {
    this.data = {
      ...data.bookComponent,
      metadata: {
        ...pick(data.bookComponent, ['metadata']).metadata,
        ...pick(data, ['fileId', 'filename']),
      },
    }

    this.oldFileId = data.bookComponent.metadata.fileId
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Overwrite Command'
  }

  async run() {
    const bookComponent = new BookComponent(this.data)

    try {
      const updatedBookComponent = await bookComponent.save()

      let bookComponentVersions = await BookComponentVersion.query()
        .where({
          bookComponentId: updatedBookComponent.bookComponentVersionId,
        })
        .orderBy('created', 'desc')

      const created = new Date().toISOString()

      bookComponentVersions = bookComponentVersions.find(
        bc =>
          bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
          this.data.metadata.filename.replace(/\.[^/.]+$/, ''),
      )

      const bookComponentVersion = await BookComponentVersion.query()
        .patch({ metadata: updatedBookComponent.metadata, created })
        .findOne({
          id: bookComponentVersions.id,
        })
        .orderBy('created', 'desc')
        .returning('*')

      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentVersion)
        .patch({ created, fileId: updatedBookComponent.metadata.fileId })
        .where('fileId', this.oldFileId)

      await File.query().delete().findOne({ id: this.oldFileId })

      return updatedBookComponent
    } catch (e) {
      throw new Error(e)
    }
  }
}

module.exports = OverwriteCommand
