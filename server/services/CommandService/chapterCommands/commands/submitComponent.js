const { BookComponent, BookComponentFile, Book } = require('@pubsweet/models')

class SubmitComponent {
  constructor(data) {
    this.id = data.id
    this.transaction = data.transaction || null
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return `Chapter Submit Command for bookComponent ${this.id}`
  }

  async run() {
    const bookComponent = await BookComponent.query(this.transaction).findOne({
      id: this.id,
    })

    const book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    const status = book.workflow === 'pdf' ? 'tagging' : 'converting'

    await BookComponent.query(this.transaction)
      .patch({ status })
      .findOne({ id: bookComponent.id })

    const filesConverted = await BookComponent.latestComponentFiles(
      bookComponent,
      'source',
      this.transaction,
    )

    await BookComponentFile.query(this.transaction)
      .patch({ status })
      .whereIn(
        'id',
        filesConverted.map(f => f.id),
      )

    await book.updateStatus(this.transaction)
  }
}

module.exports = SubmitComponent
