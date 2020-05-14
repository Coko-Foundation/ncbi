/* eslint-disable no-return-await */
// const config = require('config')
// const { model: Book } = require('ncbi-data-model/src/book')
// const { model: Division } = require('ncbi-data-model/src/division')
// const {
//   models: [{ model: Team }],
// } = require('@pubsweet/model-team')

class BookService {
  constructor(model) {
    this.bookModel = model
  }
}

module.exports = BookService
