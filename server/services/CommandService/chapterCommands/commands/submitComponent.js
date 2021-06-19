const { BookComponent, BookComponentFile, Book } = require('@pubsweet/models')

class SubmitComponent {
  constructor(data) {
    this.id = data.id
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Submit Command'
  }

  async run() {
    const bookComponent = await BookComponent.query()
      .patch({ status: 'converting' })
      .findOne({ id: this.id })
      .returning('*')

    const filesConverted = await bookComponent.getLatestBookComponentFiles(
      'source',
    )

    await BookComponentFile.query()
      .patch({ status: 'converting' })
      .whereIn(
        'id',
        filesConverted.map(f => f.id),
      )

    const book = await Book.query().findOne({ id: bookComponent.bookId })
    await book.updateStatus()
  }
}

module.exports = SubmitComponent
