const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Book,
} = require('@pubsweet/models')

class IncreaseFileVersionCommand {
  constructor({ isWholeBook, files, ...data }) {
    this.isWholeBook = isWholeBook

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

    this.files = files || [
      {
        bookComponentId: null,
        category: 'source',
        ownerId: data.ownerId,
        id: data.metadata.fileId,
        name: data.metadata.filename,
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

    let bookComponentVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: this.data.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    if (
      (this.isWholeBook && bookComponentVersion === undefined) ||
      !this.isWholeBook
    ) {
      try {
        bookComponentVersion = new BookComponentVersion({
          bookComponentId: this.data.bookComponentVersionId,
          ...pick(this.data, [
            'ownerId',
            'bookId',
            'abstract',
            'metadata',
            'title',
          ]),
          versionName: (
            Number.parseInt((bookComponentVersion || {}).versionName || 0, 10) +
            1
          ).toString(),
          status: 'new-upload',
        })

        await bookComponentVersion.save()
      } catch (e) {
        throw Error(e)
      }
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
