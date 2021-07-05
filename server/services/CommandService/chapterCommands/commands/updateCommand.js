/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
const omit = require('lodash/omit')

const {
  Book,
  BookComponent,
  BookComponentFile,
  SourceConvertedFile,
  Division,
} = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')

class UpdateCommand {
  constructor(data) {
    this.data = omit(data, ['files', 'transaction'])
    this.files = data.files || []
    this.transaction = data.transaction
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Update Command'
  }

  async run() {
    const { status } = await BookComponent.query(this.transaction).findOne({
      id: this.data.id,
    })

    const bookComponent = await BookComponent.query(this.transaction)
      .patch({
        abstract: this.data.abstract,
        componentType: this.data.componentType,
        metadata: this.data.metadata,
        status: status === 'in-review' ? 'in-review' : this.data.status,
        title: this.data.title,
      })
      .findOne({ id: this.data.id })
      .returning('*')

    await this.updateDivision(bookComponent)

    const fileStatus = status === 'in-review' ? 'in-review' : this.data.status

    let converted = null

    if (this.files.length > 0) {
      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = this.files.length; i < len; i++) {
        const bookComponentFile = await bookComponent.addFile(
          this.files[i],
          this.files[i].category,
          fileStatus,
          this.transaction,
        )

        if (bookComponentFile.category === 'converted') {
          converted = bookComponentFile
        }
      }
    }

    // update source files
    const latestSource = await bookComponent.getLatestBookComponentFiles(
      'source',
    )

    await BookComponentFile.query(this.transaction)
      .patch({ status: fileStatus })
      .whereIn(
        'id',
        latestSource.map(ls => ls.id),
      )

    if (converted) {
      await SourceConvertedFile.query(this.transaction).insert(
        latestSource.map(source => ({
          sourceId: source.id,
          convertedId: converted.id,
        })),
      )
    }

    const book = await Book.query(this.transaction).findOne({
      id: bookComponent.bookId,
    })

    await book.updateStatus(this.transaction)

    return bookComponent
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisions = await Division.query(this.transaction).where({
      bookId: bc.bookId,
    })

    let division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(bc.componentType),
    )

    if (!division) {
      division = divisions.find(div => div.label === 'body')
    }

    const divisionService = new DivisionService(division, this.transaction)
    await divisionService.addBookComponents([bc])
  }
}

module.exports = UpdateCommand
