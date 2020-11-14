const omit = require('lodash/omit')

const { BookComponent, BookComponentVersion } = require('@pubsweet/models')

class UpdateCommand {
  constructor(data) {
    this.data = omit(data, ['files'])
    this.files = data.files
  }

  async run() {
    const bookComponent = await BookComponent.query()
      .patch({
        abstract: this.data.abstract,
        componentType: this.data.componentType,
        metadata: this.data.metadata,
        status: this.data.status,
        title: this.data.title,
      })
      .findOne({ id: this.data.id })
      .returning('*')

    const bookComponentLatestVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: bookComponent.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    await BookComponentVersion.query()
      .patch(omit(this.data, ['componentType', 'parentId', 'id']))
      .findOne({
        id: bookComponentLatestVersion.id,
      })
      .orderBy('created', 'desc')
      .returning('*')

    if (this.files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentLatestVersion)
        .insert(this.files)
    }

    return bookComponent
  }
}

module.exports = UpdateCommand
