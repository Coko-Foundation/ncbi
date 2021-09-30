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

      await Collection.query(trx)
        .patch({
          components: componentsList,
        })
        .where('id', id)

      return newCollectionGroup
    } catch (e) {
      throw e
    }
  })
}

// update group
const updateCustomGroup = async (_, { input, id }, ctx) => {
  await Collection.query().patch(input).findOne({ id })
  return await Collection.query().findOne({ id })
}

const updateCollectionOrder = async (
  _,
  { collectionId, ids, index = 0 },
  ctx,
) => {
  return useTransaction(async trx => {
    // collection where [ids] are going
    const collection = await Collection.query(trx).findOne({ id: collectionId })
    // book object of ids
    const books = await Book.query(trx).whereIn('id', ids)
    const newComponents = cloneDeep(collection.components) || []

    if (books.length > 0) {
      const previousCollectionIds = books.map(x => x.collectionId)

      // find current collections/custom groups and remove books from there
      const previousCollections = await Collection.query(trx).whereIn(
        'id',
        previousCollectionIds,
      )

      await Promise.all(
        previousCollections.map(thiscollection => {
          const filteredComponents = cloneDeep(
            thiscollection.components,
          ).filter(c => !ids.includes(c))

          return Collection.query(trx)
            .patch({
              components: filteredComponents,
            })
            .findOne({ id: thiscollection.id })
        }),
      )

      newComponents.splice(index, 0, ...ids)

      await Collection.query(trx)
        .patch({
          components: newComponents.filter((value, inx, self) => {
            return self.indexOf(value) === inx
          }),
        })
        .where('id', collectionId)

      // update books custom group id
      await Promise.all(
        books.map(async thisbook => {
          return await Book.query(trx)
            .patch({ collectionId })
            .where('id', thisbook.id)
        }),
      )
    } else {
      const oldIndex = newComponents.findIndex(x => x === ids[0])
      newComponents.splice(oldIndex, 1)
      newComponents.splice(index, 0, ids[0])

      await Collection.query(trx)
        .patch({
          components: newComponents,
        })
        .where('id', collectionId)
    }

    return await Collection.query(trx).findOne({ id: collectionId })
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
      const allBookIds = []

      if (collection.components) {
        allBookIds.push(...collection.components)
      }

      const allCollections = await Collection.query().whereIn(
        'id',
        collection.components,
      )

      allCollections.forEach(element => {
        if (element.components) {
          allBookIds.push(...element.components)
        }
      })

      return Book.query().whereIn('id', allBookIds)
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
    updateCollectionOrder,
  },
  Query: {
    getCollections,
    getCollection,
    getDashboard,
  },
}
