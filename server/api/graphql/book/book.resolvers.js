/* eslint-disable no-const-assign */
/* eslint-disable camelcase */
/* eslint-disable consistent-return */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const flatten = require('lodash/flatten')

const { Book, TeamMember, BookComponent } = require('@pubsweet/models')

const { SearchService, Domain } = require('../../../services')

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

const createBook = async (_, { input }, ctx) => {
  const domain = new Domain({ ...input, user: ctx.user })
  return domain.executeCommand('create')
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
  const domain = new Domain({ id, input })
  return domain.executeCommand('update')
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
          results: (
            (teams.find(tm => tm.role === 'user') || {}).members || []
          ).map(member => member.user),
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
