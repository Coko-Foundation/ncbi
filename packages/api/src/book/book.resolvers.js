/* eslint-disable camelcase */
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
  TeamMemberFactory,
  StreamService,
} = require('ncbi-data-services')
const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')
const { model: Book } = require('ncbi-data-model/src/book')
const { model: File } = require('ncbi-data-model/src/file')
const DivisionService = require('ncbi-data-services/src/division/divisionService')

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
  const teamServices = await TeamService.create(bookService)

  /* find Editor Team and assigning current user to the created Book */
  const teamServiceEditor = teamServices.find(
    teamService => teamService.teamModel.role === 'editor',
  )

  await TeamMember.query().insert({
    status: 'enabled',
    teamId: teamServiceEditor.teamModel.id,
    userId: ctx.user,
  })

  return bookService.model
}

const getBook = async (_, args, ctx) => {
  const { id, input } = args

  const bookService = await BookService.getBook({ id })
  const bookTeams = await bookService.getTeams()

  let users = {
    metadata: { skip: 0, take: 10, total: 0 },
    results: [],
  }

  if (input) {
    input.filter = [
      {
        where: ['status', 'enabled'],
      },
    ]
    users = await TeamMemberFactory.getOrganizationUsers(
      input,
      bookService.model.organisationId,
    )
    const teamMemberService = new TeamMemberService()
    teamMemberService.setUsers(users.results)
    teamMemberService.setTeams(bookTeams)
    const teamOfUsers = await teamMemberService.getTeamsOfUsers()

    users.results.map(usr => {
      usr.teams = teamOfUsers[usr.id]
      return usr
    })
  }

  const book = await bookService.model.getFile()

  return Object.assign(
    {},
    book,
    { users },
    { teams: bookTeams.map(tm => tm.teamModel) },
  )
}

const updateBook = async (_, { id, input }, ctx) => {
  const { file, ...restUpdate } = input
  let book = await Book.query().findOne({ id })

  let bookUpdate = Object.assign({}, restUpdate)
  if (file instanceof Promise) {
    const { stream, filename } = await file
    const data = await StreamService.fileToDatabase({ filename, stream })

    /* Save File to Database */
    const fileModelSource = new File({
      category: 'bookCover',
      fileSize: 1,
      name: data.filename,
      source: data.source,
    })

    const savedBookCover = await fileModelSource.save()
    bookUpdate = Object.assign({}, bookUpdate, { fileId: savedBookCover.id })
  }

  await Book.query()
    .patch(bookUpdate)
    .findOne({ id })
    .returning('*')
    .debug()

  if (
    restUpdate.settings &&
    restUpdate.settings.toc &&
    restUpdate.settings.toc.order_chapters_by !==
      book.settings.toc.order_chapters_by
  ) {
    const divisionService = await DivisionService.getDivision({
      bookId: id,
      label: 'body',
    })

    await divisionService.orderDivisionBy(
      restUpdate.settings.toc.order_chapters_by,
    )
  }

  // remove image from Files if null
  // use relations to delete automatically
  if (restUpdate.fileId === null && book.fileId !== null) {
    await File.query().deleteById(book.fileId)
  }

  book = await book.getFile()

  return book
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

const getBookDivisions = async (_, { bookId }, ctx) => {}

module.exports = {
  Book: {
    async divisions(book, _, ctx) {
      const service = await BookService.getBook({ id: book.id })
      const divisions = await service.getBookComponentsByDivision()
      return divisions
    },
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
    getBookDivisions,
    getBooks,
  },
}
