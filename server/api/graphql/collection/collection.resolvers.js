const { Book, Collection, DashboardView, File } = require('@pubsweet/models')
const cloneDeep = require('lodash/cloneDeep')
const merge = require('lodash/merge')
const omit = require('lodash/omit')
const FileType = require('file-type')
const concat = require('concat-stream')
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
    console.log('cover', cover)

    if (cover) {
      collectionObj = cloneDeep({
        ...collectionObj,
        fileIdCover: cover.id,
      })
    }
  }

  console.log('after', collectionObj)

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

const getDashboard = async (_, args, ctx) => {
  const searchedCollectionBooks = new SearchService(DashboardView, {
    ...args.input,
    filter: args.input.search.criteria,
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
