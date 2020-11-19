const pick = require('lodash/pick')
const { BookComponent, BookComponentVersion } = require('@pubsweet/models')

class IncreaseFileVersionCommand {
  constructor(data) {
    this.data = {
      ...data,
      status: 'converting',
    }

    this.files = [
      {
        bookComponentId: null,
        category: 'source',
        fileId: data.metadata.fileId,
      },
    ]
  }

  async run() {
    const bookComponent = new BookComponent({
      ...this.data,
      status: this.data === 'in-review' ? 'in-review' : this.data.status,
    })
    await bookComponent.save()

    const bookComponentLatestVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: this.data.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    const bookComponentVersion = new BookComponentVersion({
      bookComponentId: this.data.bookComponentVersionId,
      ...pick(this.data, [
        'ownerId',
        'bookId',
        'abstract',
        'metadata',
        'status',
        'title',
      ]),
      versionName: (
        Number.parseInt(
          (bookComponentLatestVersion || {}).versionName || 0,
          10,
        ) + 1
      ).toString(),
    })

    await bookComponentVersion.save()

    if (this.files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentVersion)
        .insert(this.files)
    }

    return bookComponent
  }
}

module.exports = IncreaseFileVersionCommand
