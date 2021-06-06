const pick = require('lodash/pick')

const {
  BookComponent,
  BookComponentVersion,
  Book,
} = require('@pubsweet/models')

class IncreaseFileVersionCommand {
  constructor({ isWholeBook, files, ...data }) {
    this.isWholeBook = isWholeBook

    const status = data.status === 'in-review' ? 'in-review' : 'new-upload'

    this.data = {
      ...data,
      publishedDate: data.publishedDate
        ? new Date(data.publishedDate).toISOString()
        : null,
      status,
      metadata: {
        ...data.metadata,
        url: '',
      },
    }

    this.files = files || [
      {
        bookComponentId: null,
        category: 'source',
        status,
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

    let bookComponentVersions = await BookComponentVersion.query()
      .where({
        bookComponentId: this.data.bookComponentVersionId,
      })
      .orderBy('created', 'desc')

    let bookComponentVersion = null

    if (this.isWholeBook) {
      bookComponentVersions = bookComponentVersions.filter(
        bc =>
          (bc.metadata.filename || '').replace(/\.[^/.]+$/, '') ===
          this.data.metadata.filename.replace(/\.[^/.]+$/, ''),
      )
    }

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
        Number.parseInt((bookComponentVersions[0] || {}).versionName || 0, 10) +
        1
      ).toString(),
      status: 'new-upload',
    })

    await bookComponentVersion.save()

    if (this.files.length > 0) {
      this.files.forEach(async f => {
        await bookComponentVersion.addFile(f, f.category, 'new-upload')
      })
    }

    const book = await Book.query().findOne({ id: this.data.bookId })
    await book.updateStatus()

    return bookComponent
  }
}

module.exports = IncreaseFileVersionCommand
