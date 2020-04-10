/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */

const omitBy = require('lodash/omit')
const isNull = require('lodash/isNull')
const {
  OrganisationService,
  OrganisationCreateService,
  SearchService,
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
  const { id, input } = args
  const service = new OrganisationService({ id })
  const teams = await service.getTeams()
  let users = {}
  if (input) {
    users = await service.getUsers(input)
  }
  const organisation = await Organisation.query().findById(id)

  return Object.assign({}, organisation, { users }, { teams })
}

const updateOrganisation = async (_, { input }, ctx) => {
  const updatedOrg = await Promise.all(
    input.map(async organisation => {
      const updateOrg = await Organisation.query().findById(organisation.id)
      Object.assign(updateOrg, organisation)
      await new Organisation(
        omitBy(updateOrg, [isNull, 'document']),
      ).saveGraph()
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

module.exports = {
  Mutation: {
    createOrganisation,
    deleteOrganisation,
    updateOrganisation,
  },
  Query: {
    getOrganisation,
    getOrganisations,
  },
}
