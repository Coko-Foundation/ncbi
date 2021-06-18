const FileType = require('file-type')
const concat = require('concat-stream')
const cloneDeep = require('lodash/cloneDeep')
const isNan = require('lodash/isNaN')
const merge = require('lodash/merge')
const omit = require('lodash/omit')
const startsWith = require('lodash/startsWith')

const { Book, Collection, DashboardView, File } = require('@pubsweet/models')

const { SearchService } = require('../../../services')
const notify = require('../../../services/notify')

const getCollections = async (_, args, ctx) => {
  const searchedCollections = new SearchService(Collection, {
    ...args.input,
    filter: args.input.search.criteria,
  })

  const results = await searchedCollections.search()

  return {
    metadata: searchedCollections.metadata,
    results,
  }
}

/* eslint-disable no-param-reassign */
const getCollection = async (_, { id }, ctx) => {
  const collection = await Collection.query().findOne({ id })
  //  const book = await (await Book.query().findOne({ id })).getDivisions()
  const { fileCover } = await collection.getFile()
  return { ...collection, fileCover }
}

const saveFilecover = async fileCover => {
  const { stream, filename } = await fileCover

  return new Promise((resolve, reject) => {
    stream.pipe(
      concat(async sourceBuffer => {
        const fileModelSource = new File({
          category: 'bookCover',
          fileSize: 1,
          mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
          name: filename,
          source: sourceBuffer,
        })

        resolve(fileModelSource.save())
      }),
    )
  })
}

const updateCollection = async (_, { id, input }, ctx) => {
  const collection = ctx.connectors.Collection.model.query().findById({ id })
  let collectionObj = cloneDeep({
    ...omit(input, 'fileCover'),
    metadata: merge(collection.metadata, input.metadata),
    settings: merge(collection.settings, input.settings),
  })

  if (input.fileCover instanceof Promise) {
    let cover = null
    cover = await saveFilecover(input.fileCover)

    if (cover) {
      collectionObj = cloneDeep({
        ...collectionObj,
        fileIdCover: cover.id,
      })
    }
  }

  return ctx.connectors.Collection.model
    .query()
    .patchAndFetchById(id, collectionObj)
}

const createCollection = async (_, { input }, ctx) => {
  const collection = new Collection({ ...input, ownerId: ctx.user })
  const saved = await collection.save()

  notify('collectionCreated', {
    collectionTitle: collection.title,
    organisationId: input.organisationId,
    userId: ctx.user,
  })

  return saved
}

const modifyAliasInput = input => {
  let incomingAliasValue = input.operator.eq.toLowerCase()
  const startsWithBCMS = startsWith(incomingAliasValue, 'bcms')
  if (startsWithBCMS) incomingAliasValue = incomingAliasValue.substring(4)
  const coercedToInt = parseInt(incomingAliasValue, 10)

  if (isNan(coercedToInt)) return {}

  const newCriterion = cloneDeep(input)
  newCriterion.operator.eq = coercedToInt
  return newCriterion
}

const getDashboard = async (_, args, ctx) => {
  // handle alias being a string in input, but an int in db
  const modifiedCriteria = args.input.search.criteria.map(i => {
    if (i.field === 'alias' && i.operator.eq) {
      return modifyAliasInput(i)
    }

    if (i.or) {
      const mod = i.or.map(c => {
        if (c.field === 'alias' && c.operator.eq) {
          return modifyAliasInput(c)
        }

        return c
      })

      return { or: mod }
    }

    return i
  })

  const searchedCollectionBooks = new SearchService(DashboardView, {
    ...args.input,
    filter: modifiedCriteria,
  })

  const results = await searchedCollectionBooks.search()

  return {
    metadata: searchedCollectionBooks.metadata,
    results,
  }
}

module.exports = {
  Collection: {
    // async teams(collection, _, ctx) {
    //   return ctx.connectors.Team.fetchAll(
    //     {
    //       objectId: collection.id,
    //     },
    //     ctx,
    //     { eager: '[members.[user, alias]]' },
    //   )
    // },
    async books(collection, _, ctx) {
      return Book.query().whereIn('id', collection.books)
    },
    async organisation(collection, _, ctx) {
      const teams = await ctx.connectors.Team.fetchAll(
        {
          objectId: collection.organisationId,
          objectType: 'Organisation',
        },
        ctx,
        { eager: '[members(onlyEnabledUsers).[user, alias]]' },
      )

      const organisation = await ctx.connectors.Organisation.fetchOne(
        collection.organisationId,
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
  },
  BookCollection: {
    // eslint-disable-next-line no-underscore-dangle
    __resolveType(obj) {
      return obj.type.charAt(0).toUpperCase() + obj.type.slice(1)
    },
  },
  Mutation: {
    createCollection,
    updateCollection,
  },
  Query: {
    getCollections,
    getCollection,
    getDashboard,
  },
}
