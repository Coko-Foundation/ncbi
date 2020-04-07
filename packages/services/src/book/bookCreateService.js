/* eslint-disable no-return-await */
const config = require('config')
const { model: Book } = require('ncbi-data-model/src/book')
const { model: Division } = require('ncbi-data-model/src/division')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

class BookCreateService {
  constructor(data) {
    this.bookModel = new Book(data)
  }

  async save() {
    return await this.bookModel.save()
  }

  /* Factory Create Book Services */
  static async create(data) {
    // Create Book
    const service = new BookCreateService(data)
    let book = await service.save()

    // Create Division
    const createdDivisions = await Promise.all(
      Division.DivisionConfig.map(
        async label =>
          await new Division({
            bookId: book.id,
            bookComponents: [],
            label,
          }).save(),
      ),
    )
    // Update Divisions to the book
    service.bookModel.divisions = createdDivisions.map(d => d.id)

    book = await service.save()
    return book
  }
}

module.exports = BookCreateService
