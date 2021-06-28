// const pick = require('lodash/pick')

const {
  BookComponent,
  // BookComponentVersion,
  Book,
} = require('@pubsweet/models')

class IncreaseFileVersionCommand {
  constructor({ isWholeBook, latestBookComponentFile, files, ...data }) {
    this.isWholeBook = isWholeBook

    const status = data.status === 'in-review' ? 'in-review' : 'new-upload'

    this.latestBookComponentFile = latestBookComponentFile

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
        bookComponentId: this.data.id,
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

    // const allFileVersions = Object.values(
    //   await bookComponent.getLatestBookComponentVersion(),
    // )

    // const bookComponentVersion = allFileVersions.find(
    //   bc =>
    //     (bc.metadata.filename || '').replace(/\.[^/.]+$/, '') ===
    //     this.data.metadata.filename.replace(/\.[^/.]+$/, ''),
    // )

    // const newBookComponentVersion = new BookComponentVersion({
    //   bookComponentId: this.data.bookComponentVersionId,
    //   ...pick(this.data, [
    //     'ownerId',
    //     'bookId',
    //     'abstract',
    //     'metadata',
    //     'title',
    //   ]),
    //   versionName: (
    //     Number.parseInt((bookComponentVersion || {}).versionName || 0, 10) + 1
    //   ).toString(),
    //   status: 'new-upload',
    // })

    // await newBookComponentVersion.save()

    let fileCover = null

    if (this.files.length > 0) {
      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = this.files.length; i < len; i++) {
        // eslint-disable-next-line no-await-in-loop
        await bookComponent.addFile(
          this.files[i],
          this.files[i].category,
          'new-upload',
        )

        if (this.files[i].category === 'cover') {
          fileCover = this.files[i].id
        }
      }
    }

    if (fileCover) {
      await Book.query()
        .patch({ fileCover })
        .findOne({ id: bookComponent.bookId })
    }

    const book = await Book.query().findOne({ id: this.data.bookId })
    await book.updateStatus()

    return bookComponent
  }
}

module.exports = IncreaseFileVersionCommand
