const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Book,
} = require('@pubsweet/models')

class IncreaseFileVersionCommand {
  constructor(data) {
    this.data = {
      ...data,
      publishedDate: data.publishedDate
        ? new Date(data.publishedDate).toISOString()
        : null,
      status: data.status === 'in-review' ? 'in-review' : 'new-upload',
      metadata: {
        ...data.metadata,
        url: '',
      },
    }

    this.files = data.files || [
      {
        bookComponentId: null,
        category: 'source',
        ownerId: data.ownerId,
        fileId: data.metadata.fileId,
      },
    ]
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter IncreaseFileVersion Command'
  }

  async run() {
    const bookComponent = new BookComponent(this.data)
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
        'title',
      ]),
      versionName: (
        Number.parseInt(
          (bookComponentLatestVersion || {}).versionName || 0,
          10,
        ) + 1
      ).toString(),
      status: 'new-upload',
    })

    await bookComponentVersion.save()

    if (this.files.length > 0) {
      await BookComponentVersion.relatedQuery('files')
        .for(bookComponentVersion)
        .insert(this.files)
    }

    if (this.files.length > 0) {
      this.files.forEach(async f => {
        await bookComponentVersion.addFile(f, f.category)
      })
    }

    const book = await Book.query().findOne({ id: this.data.bookId })
    await book.updateStatus()

    return bookComponent
  }
}

module.exports = IncreaseFileVersionCommand
