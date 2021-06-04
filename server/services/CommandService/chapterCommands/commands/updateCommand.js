const omit = require('lodash/omit')

const {
  Book,
  BookComponent,
  BookComponentVersion,
  Division,
} = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')

class UpdateCommand {
  constructor(data) {
    this.data = omit(data, ['files'])
    this.files = data.files || []
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Update Command'
  }

  async run() {
    const { status } = await BookComponent.query().findOne({
      id: this.data.id,
    })

    const bookComponent = await BookComponent.query()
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
      this.files.forEach(async f => {
        if (f.bookComponentVersionId === null) {
          await bookComponent.addFile(f, f.category)
        } else if (f.bookComponentId === null) {
          await bookComponentLatestVersion.addFile(f, f.category)
        }
      })
    }

    const book = await Book.query().findOne({ id: bookComponent.bookId })
    await book.updateStatus()

    return bookComponent
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisions = await Division.query().where({
      bookId: bc.bookId,
    })

    let division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(bc.componentType),
    )

    if (!division) {
      division = divisions.find(div => div.label === 'body')
    }

    const divisionService = new DivisionService(division)
    await divisionService.addBookComponents([bc])
  }
}

module.exports = UpdateCommand
