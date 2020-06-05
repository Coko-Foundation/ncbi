/* eslint-disable no-return-await */
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: Division } = require('ncbi-data-model/src/division')

const SECTION = 'body'

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
    this.division = Division.query().findOne({
      bookId: data.bookId,
      label: data.section || SECTION,
    })
  }

  async getDivision() {
    this.division = await this.division
    return this.division
  }

  async save() {
    const model = await this.baseModel.save()
    if (!this.division.bookComponents.find(b => b === model.id)) {
      this.division.bookComponents.push(model.id)
      const { bookComponents } = this.division
      await Division.query()
        .patch({ bookComponents })
        .findById(this.division.id)
    }
    return model
  }

  get model() {
    return this.baseModel
  }

  static async create(data) {
    const service = new BookComponentService(data)
    const division = await service.getDivision()
    service.baseModel.divisionId = division.id

    await service.save()

    return service
  }

  static async getBook(data) {
    const book = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(book)
    return bookService
  }
}

module.exports = BookComponentService
