/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */

const flatten = require('lodash/flatten')

const { Organisation, Team } = require('@pubsweet/models')

const { SearchService } = require('../../../services')

const getOrganisations = async (_, args, ctx) => {
  const { input } = args

  if (input && input.search && input.search.criteria[0].operator.fullSearch) {
    input.filter = [
      {
        whereRaw: [
          `${input.search.criteria[0].field} @@ to_tsquery(?)`,
          [`${input.search.criteria[0].operator.fullSearch}:*`],
        ],
      },
    ]
  }

  const searchedOrganisations = new SearchService(Organisation, input)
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

const createOrganisation = async (_, { input }, ctx) => {
  const organisation = await Organisation.create(input)

  if (input.teams) {
    await Promise.all(
      input.teams.map(async team => {
        const foundTeam = await ctx.connectors.Team.model.query().findOne({
          objectId: organisation.id,
          objectType: 'Organisation',
          role: team.role,
        })

        return ctx.connectors.Team.update(foundTeam.id, team, ctx, {
          eager: 'members.user.teams',
          unrelate: false,
        })
      }),
    )
  }

  return organisation
}

const organisationTeams = async (organisation, __, ctx) =>
  ctx.connectors.Team.model.query().where({
    objectId: organisation.id,
  })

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

  return {
    ...organization,
    users: {
      metadata: { skip: 0, take: 10, total: users.length },
      results: users,
    },
    teams,
  }
}

const updateOrganisation = async (_, { input }, ctx) => {
  const updatedOrg = await Promise.all(
    input.map(async organisation => {
      const organization = await Organisation.query()
        .patch(organisation)
        .where('id', '=', organisation.id)
        .returning('*')

      if (organisation.teams) {
        await Promise.all(
          organisation.teams.map(async team => {
            const foundTeam = await ctx.connectors.Team.model.query().findOne({
              objectId: organisation.id,
              objectType: 'Organisation',
              role: team.role,
            })

            return ctx.connectors.Team.update(foundTeam.id, team, ctx, {
              eager: 'members.user.teams',
              unrelate: false,
            })
          }),
        )
      }

      return organization
    }),
  )

  return flatten(updatedOrg)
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
  },
}
