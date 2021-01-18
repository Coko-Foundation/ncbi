/* eslint-disable no-return-await */

const { Division } = require('@pubsweet/models')

const BookService = require('./bookService')

class BookCreateService {
  /* Factory Create Book Services */
  static async create(data) {
    // Create Book
    const service = new BookService(data)
    const book = await service.save()

    // Create Division
    const createdDivisions = await Promise.all(
      Division.DivisionConfig.map(
        async label =>
          await new Division({
            bookComponents: [],
            bookId: book.id,
            label,
          }).save(),
      ),
    )

    // Update Divisions to the book
    service.model.divisions = createdDivisions.map(d => d.id)

    await service.save()
    return service
  }
}

module.exports = BookCreateService
