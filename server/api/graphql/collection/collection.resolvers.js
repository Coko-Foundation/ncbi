const { Book, Collection, DashboardView } = require('@pubsweet/models')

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
const getCollection = async (_, { id }, ctx) =>
  ctx.connectors.Collection.model.query().findOne({ id })

const updateCollection = async (_, { id, input }, ctx) => {
  if (input.metadata) {
    const { metadata } = await ctx.connectors.Collection.model
      .query()
      .findById(id)

    input.metadata = { ...metadata, ...input.metadata }
  }

  return ctx.connectors.Collection.model.query().patchAndFetchById(id, input)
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
