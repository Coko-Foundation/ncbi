/* eslint-disable no-const-assign */
/* eslint-disable camelcase */
/* eslint-disable consistent-return */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const flatten = require('lodash/flatten')

const {
  Book,
  Collection,
  File,
  TeamMember,
  BookComponent,
} = require('@pubsweet/models')

const {
  BookCreateService,
  SearchService,
  TeamService,
  StreamService,
  DivisionService,
  BookComponentOrder,
  BookComponentService,
} = require('../../../services')

const getBooks = async (_, args, ctx) => {
  const searchedBooks = new SearchService(Book, {
    ...args.input,
    filter: args.input.search.criteria,
  })

  const results = await searchedBooks.search()

  return {
    metadata: searchedBooks.metadata,
    results,
  }
}

const createBook = async (
  _,
  { input: { collections, ...bookFields } },
  ctx,
) => {
  // create book

  const bookService = await BookCreateService.create({
    ...bookFields,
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

  if (collections.length) {
    await Promise.all(
      collections.map(async id => {
        const col = await Collection.query().findOne({ id })

        col.books.push(bookService.model.id)

        return await Collection.query()
          .patch({ books: col.books })
          .whereIn('id', collections)
      }),
    )
  }

  return bookService.model
}

const getBook = async (_, args, ctx) => {
  const { id, limit = 50, before } = args

  const book = await (await Book.query().findOne({ id })).getDivisions()

  const { file } = await book.getFile()

  let bookComponents = flatten(
    book.divisions.map(division => division.bookComponents),
  )

  let start = 0

  if (before) {
    start =
      bookComponents.indexOf(before) >= 0
        ? bookComponents.indexOf(before)
        : limit
  }

  bookComponents = bookComponents.slice(start, limit)

  return { ...book, bookComponents, file }
}

const updateBook = async (_, { id, input }, ctx) => {
  const { file, ...restUpdate } = input
  let book = await Book.query().findOne({ id })

  let bookUpdate = { ...restUpdate }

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
    bookUpdate = { ...bookUpdate, fileId: savedBookCover.id }
  }

  await Book.query().patch(bookUpdate).findOne({ id }).returning('*')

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

    const orderService = new BookComponentOrder(divisionService)
    await orderService.orderBy(restUpdate.settings.toc.order_chapters_by)

    const bookComponentServices = await BookComponentService.getParts({
      bookId: id,
      componentType: 'part',
    })

    await Promise.all(
      bookComponentServices.map(async bcService => {
        const orderService = new BookComponentOrder(bcService)
        return await orderService.orderBy(
          restUpdate.settings.toc.order_chapters_by,
        )
      }),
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
  await Book.relatedQuery('divisions').delete().whereIn('book_id', id)

  await Book.query().delete().whereIn('id', id)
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
        await TeamMember.query().delete().whereIn('team_id', [id])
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
    async bookComponents(book, _, ctx) {
      const bookComponents = await BookComponent.query().where({
        bookId: book.id,
        parentId: null,
      })

      return await Promise.all(
        bookComponents.map(async bookComponent => {
          const bc = new BookComponent(bookComponent)
          return await bc
            .getBookComponentVersions()
            .orderByRaw('file_versions.version_name::int desc')
        }),
      )
    },
    async organisation(book, _, ctx) {
      const teams = await ctx.connectors.Team.fetchAll(
        {
          objectId: book.organisationId,
          objectType: 'Organisation',
        },
        ctx,
        { eager: '[members(onlyEnabledUsers).[user, alias]]' },
      )

      const organisation = await ctx.connectors.Organisation.fetchOne(
        book.organisationId,
        ctx,
      )

      return Object.assign(organisation, {
        teams,
        users: {
          metadata: {},
          results: teams
            .find(tm => tm.role === 'user')
            .members.map(member => member.user),
        },
      })
    },
    async parts(book, _, ctx) {
      return await BookComponent.query().where({
        bookId: book.id,
        componentType: 'part',
      })
    },
    async teams(book, _, ctx) {
      return await ctx.connectors.Team.fetchAll(
        {
          objectId: book.id,
        },
        ctx,
        { eager: '[members.[user, alias]]' },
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
