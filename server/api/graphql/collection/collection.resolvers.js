/* eslint-disable no-return-await */
const cloneDeep = require('lodash/cloneDeep')
const isNan = require('lodash/isNaN')
const uniqBy = require('lodash/uniqBy')
const startsWith = require('lodash/startsWith')
const { useTransaction } = require('@coko/server')

const { Book, Collection, DashboardView } = require('@pubsweet/models')

const { SearchService, Domain } = require('../../../services')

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

const updateCollection = async (_, { id, input }, ctx) => {
  const domain = new Domain({ id, input })
  return domain.executeCommand('updateCollection')
}

const createCollection = async (_, { input }, ctx) => {
  return useTransaction(async transaction => {
    const domain = new Domain({ ...input, user: ctx.user, transaction })
    return await domain.executeCommand('createCollection')
  })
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

// create group
const createCustomGroup = async (_, { id, input }, ctx) => {
  return useTransaction(async trx => {
    // eslint-disable-next-line no-useless-catch
    try {
      const newCollectionGroup = await Collection.query(trx).insert({
        ...input,
        ownerId: ctx.user,
        collectionType: 'customGroup',
      })

      const parentCollection = (await Collection.query(trx).findOne({ id }))
        .components

      const componentsList =
        parentCollection && parentCollection.length ? parentCollection : []

      componentsList.unshift(newCollectionGroup.id)

      await Collection.query(trx).findOne({ id }).patch({
        components: componentsList,
      })

      return newCollectionGroup
    } catch (e) {
      throw e
    }
  })
}

// update group
const updateCustomGroup = async (_, { input, id }, ctx) => {
  return useTransaction(async trx => {
    return await Collection.query(trx).where('id', id).patch(input)
  })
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
    async workflow(collection) {
      //   console.log(collection.books)
      const books = await Book.query().where({ collectionId: collection.id })

      const booksCol = uniqBy(
        await Book.query().whereIn(
          'id',
          books.map(b => b.id),
        ),
        'workflow',
      )

      return booksCol.length === 1 ? booksCol[0].workflow : null
    },
    async books(collection, _, ctx) {
      return Book.query().whereIn('id', collection.components)
    },
    async customGroups(collection, _, ctx) {
      return Collection.query().whereIn('id', collection.components)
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
    createCustomGroup,
    updateCustomGroup,
  },
  Query: {
    getCollections,
    getCollection,
    getDashboard,
  },
}
