/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */

const omitBy = require('lodash/omit')
const isNull = require('lodash/isNull')
const { BookCreateService, SearchService } = require('ncbi-data-services')
const { model: Book } = require('ncbi-data-model/src/book')

const getBooks = async (_, args, ctx) => {
  const { input } = args
  const searchedBooks = new SearchService(Book, input)
  const results = await searchedBooks.search()

  return {
    metadata: searchedBooks.metadata,
    results,
  }
}

const createBook = async (_, { input }, ctx) => {
  const book = await BookCreateService.create({
    ...input,
  })

  return book
}

const getBook = async (_, args, ctx) => {
  const { id } = args

  const book = await Book.query().findById(id)

  return Object.assign({}, book)
}

// const updateBook = async (_, { input }, ctx) => {
//   const updatedBook = await Promise.all(
//     input.map(async book => {
//       const updateBook = await Book.query().findById(book.id)
//       Object.assign(updateBook, book)
//       await new Book(omitBy(updateBook, isNull)).saveGraph()
//       return book.id
//     }),
//   )

//   return await Book.query().whereIn('id', updatedBook)
// }

const deleteBook = async (_, { id }, ctx) => {
  await Book.relatedQuery('divisions')
    .delete()
    .whereIn('book_id', id)

  await Book.query()
    .delete()
    .whereIn('id', id)
  return id
}

const checkAllBook = async (_, { action }, ctx) => {
  if (action === 'DELETE') {
    await Book.relatedQuery('divisions').delete()

    await Book.query().delete()

    return 'deleted'
  }
  return true
}

module.exports = {
  Book: {
    async organisation(book, _, ctx) {
      return await ctx.connectors.Organisation.fetchOne(
        book.organisationId,
        ctx,
      )
    },
  },
  Mutation: {
    checkAllBook,
    createBook,
    deleteBook,
    // updateBook,
  },
  Query: {
    getBook,
    getBooks,
  },
}
