/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const {
  OrganisationService,
  OrganisationCreateService,
  SearchService,
  TeamMemberService,
  TeamUserService,
} = require('ncbi-data-services')
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

const getOrganisations = async (_, args, ctx) => {
  const { input } = args
  if (input.search && input.search.criteria[0].operator.fullSearch) {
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
  const organisation = await OrganisationCreateService.create({
    ...input,
  })

  return await OrganisationService.getWithTeamsAndUsers({ id: organisation.id })
}

const getOrganisation = async (_, args, ctx) => {
  const { id } = args

  const service = await OrganisationService.getOrganization({ id })
  const teams = await service.getTeams()

  let users = {}

  const teamUser = new TeamUserService(
    {
      object_id: id,
      object_type: 'Organisation',
      role: 'user',
    },
    { take: 10 },
  )
  users = await teamUser.find({
    filter: [
      {
        whereNot: ['status', 'rejected'],
      },
    ],
  })

  const teamMemberService = new TeamMemberService()
  teamMemberService.setUsers(users.results)
  teamMemberService.setTeams(teams)
  const teamOfUsers = await teamMemberService.getTeamsOfUsers()
  users.results.map(usr => {
    usr.teams = teamOfUsers[usr.id]
    return usr
  })

  return Object.assign(
    {},
    service.organisationModel,
    { users },
    { teams: teams.map(tm => tm.teamModel) },
  )
}

const updateOrganisation = async (_, { input }, ctx) => {
  const updatedOrg = await Promise.all(
    input.map(async organisation => {
      await Organisation.query()
        .patch(organisation)
        .where('id', '=', organisation.id)

      return organisation.id
    }),
  )

  return await Organisation.query().whereIn('id', updatedOrg)
}

const deleteOrganisation = async (_, { id }, ctx) => {
  await Team.query()
    .delete()
    .whereIn('object_id', id)
    .andWhere(query => {
      query.where('object_type', '=', 'Organisation')
    })

  await Organisation.query()
    .delete()
    .whereIn('id', id)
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
  } else if (action === 'UPDATE') {
    await Organisation.query()
      .skipUndefined()
      .patch(input)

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
}
