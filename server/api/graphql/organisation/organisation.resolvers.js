/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */

const { flatten, get, sortBy } = require('lodash')

const { Organisation, Team } = require('@pubsweet/models')

const { SearchService, Publisher } = require('../../../services')

const getOrganisations = async (_, args) => {
  const searchedOrganisations = new SearchService(Organisation, {
    filter: get(args, 'input.search.criteria'),
    sort: get(args, 'input.sort'),
  })

  let results = await searchedOrganisations.search()

  results = results.map(user => {
    user.teams = (user.teams || []).filter(team => team.role !== 'user')
    return user
  })

  return {
    metadata: searchedOrganisations.metadata,
    results,
  }
}

// Returns the organizations that this organization can set as publishers
// If the org is only a publisher org, then they need to choose themselves
const publisherOptions = async organization => {
  if (!organization.settings.type.funder) {
    return [organization]
  }

  return Organisation.query().whereJsonSupersetOf('settings:type', {
    publisher: true,
  })
}

const createOrganisation = async (_, { input }, ctx) => {
  const publisher = new Publisher(input)
  return publisher.executeCommand('create')
}

const organisationTeams = async (organisation, __, ctx) =>
  ctx.connectors.Team.model.query().where({
    objectId: organisation.id,
  })

const organisationCollections = async (organisation, __, ctx) =>
  ctx.connectors.Collection.model
    .query()
    .where({ organisationId: organisation.id, collectionType: 'collection' })
    .orderBy('title')

const getOrganisation = async (_, args, ctx) => {
  const { id } = args
  const organization = await Organisation.query().findOne({ id })

  const users = []

  const teams = await ctx.connectors.Team.fetchAll(
    {
      objectId: id,
    },
    ctx,
    { eager: '[members(allButRejectedUsers).[user, alias]]' },
  )

  const teamMembers = flatten(teams.map(team => team.members))

  teamMembers.forEach(tm => {
    const foundUserIndex = users.findIndex(user => user.id === tm.user.id)
    const findTeam = teams.find(team => team.id === tm.teamId)

    if (foundUserIndex < 0) {
      users.push({
        ...tm.user,
        status: tm.status,
        awardeeAffiliation: tm.awardeeAffiliation,
        awardNumber: tm.awardNumber,
        teams: [findTeam],
      })
    } else {
      users[foundUserIndex].teams.push(findTeam)

      if (findTeam.role === 'user') {
        users[foundUserIndex].status = tm.status
      }
    }
  })

  const nameSorter = user =>
    user && user.givenName && user.givenName.toLowerCase()

  const surnameSorter = user =>
    user && user.surname && user.surname.toLowerCase()

  const usernameSorter = user =>
    user && user.username && user.username.toLowerCase()

  return {
    ...organization,
    users: {
      metadata: { skip: 0, take: 10, total: users.length },
      results: sortBy(users, [nameSorter, surnameSorter, usernameSorter]),
    },
    teams,
  }
}

const updateOrganisation = async (_, { input }, ctx) => {
  const publisher = new Publisher(input)

  return publisher.executeCommand('update')
}

const deleteOrganisation = async (_, { id }, ctx) => {
  await Team.query()
    .delete()
    .whereIn('object_id', id)
    .andWhere(query => {
      query.where('object_type', '=', 'Organisation')
    })

  await Organisation.query().delete().whereIn('id', id)
  return id
}

const checkAll = async (_, { input, action }, ctx) => {
  if (action === 'DELETE') {
    await Team.query()
      .delete()
      .andWhere(query => {
        query.where('object_type', '=', 'Organisation')
      })

    await Organisation.query().delete()

    return 'deleted'
  }

  if (action === 'UPDATE') {
    await Organisation.query().skipUndefined().patch(input)

    return 'updated'
  }

  return true
}

module.exports = {
  Mutation: {
    checkAll,
    createOrganisation,
    deleteOrganisation,
    updateOrganisation,
  },
  Query: {
    getOrganisation,
    getOrganisations,
  },
  Organisation: {
    teams: organisationTeams,
    collections: organisationCollections,
    publisherOptions,
  },
}
