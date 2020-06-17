/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
  }

  get model() {
    return this.baseModel
  }

  static async getBookComponent(data) {
    const book = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(book)
    return bookService
  }
}

module.exports = BookComponentService
