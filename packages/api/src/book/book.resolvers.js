/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const {
  BookCreateService,
  BookService,
  SearchService,
  TeamService,
} = require('ncbi-data-services')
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
  // create book
  const bookService = await BookCreateService.create({
    ...input,
  })

  // create teams for that book
  await TeamService.create(bookService)
  return bookService.model
}

const getBook = async (_, args, ctx) => {
  const { id } = args

  const book = await Book.query().findById(id)

  const bookService = new BookService(book)
  const teams = await bookService.getTeams()

  return Object.assign({}, book, { teams })
}

const updateBook = async (_, { id, input }, ctx) => {
  const book = await Book.query()
    .patch(input)
    .where('id', '=', id)
    .returning('*')
    .debug()

  return book[0]
}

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
    updateBook,
  },
  Query: {
    getBook,
    getBooks,
  },
}
