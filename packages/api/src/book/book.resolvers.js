/* eslint-disable consistent-return */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const {
  BookCreateService,
  BookService,
  SearchService,
  TeamService,
  TeamMemberService,
  OrganisationService,
} = require('ncbi-data-services')
const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')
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
  const { id, input } = args
  const book = await Book.query().findById(id)

  const organizationService = new OrganisationService({
    id: book.organisationId,
  })
  const orgTeams = await organizationService.getTeams()
  const bookService = new BookService(book)
  const teams = await bookService.getTeams()
  bookService.teams = bookService.teams.concat(orgTeams)
  let users = {
    metadata: { skip: 0, take: 10, total: 0 },
    results: [],
  }

  if (input) {
    users = await bookService.getUsers(input)
    const teamMemberService = new TeamMemberService()
    teamMemberService.setUsers(users.results)
    teamMemberService.setTeams(bookService.teams)
    const teamOfUsers = await teamMemberService.getTeamsOfUsers()
    users.results.map(usr => {
      usr.teams = teamOfUsers[usr.id]
      return usr
    })
  }

  return Object.assign({}, book, { users }, { teams })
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

const updateBookTeamMembers = async (_, { input }, ctx) =>
  await Promise.all(
    input.map(async inpt => {
      const { id, team } = inpt
      if (team.members.includes(null)) {
        await TeamMember.query()
          .delete()
          .whereIn('team_id', [id])
      } else {
        return ctx.connectors.Team.update(id, team, ctx, {
          eager: 'members.user.teams',
          unrelate: false,
        })
      }
    }),
  )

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
    updateBookTeamMembers,
  },
  Query: {
    getBook,
    getBooks,
  },
}
