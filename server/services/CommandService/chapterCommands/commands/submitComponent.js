const { BookComponent, BookComponentFile, Book } = require('@pubsweet/models')

class SubmitComponent {
  constructor(data) {
    this.alias = data.alias
    this.transaction = data.transaction || null
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return `Chapter Submit Command for bookComponent alias: ${this.alias}`
  }

  async run() {
    const bookComponent = await BookComponent.query(this.transaction).findOne({
      alias: this.alias,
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
