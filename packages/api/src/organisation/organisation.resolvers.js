/* eslint-disable no-return-await */

const omitBy = require('lodash/omit')
const isNull = require('lodash/isNull')
const {
  OrganisationService,
  OrganisationCreateService,
  SearchService,
} = require('ncbi-data-services')
const { model: Organisation } = require('ncbi-data-model/src/organisation')

const getOrganisations = async (_, args, ctx) => {
  const { input } = args
  const searchedOrganisations = new SearchService(Organisation, input)
  const results = await searchedOrganisations.search()

  return {
    metadata: searchedOrganisations.metadata,
    results,
  }
}

const getOrganisation = async (_, args, ctx) => {
  const { id, input } = args
  const service = new OrganisationService({ id })

  const teams = await service.getTeams()
  const users = await service.getUsers(input)
  const organisation = await Organisation.query().findById(id)

  return Object.assign({}, organisation, { users }, { teams })
}

const createOrganisation = async (_, args, ctx) => {
  const { input } = args

  const organisation = await OrganisationCreateService.createWithTeamsAndUsers(
    { ...input },
    'adminOrganisation',
  )

  return await OrganisationService.getWithTeamsAndUsers({ id: organisation.id })
}

const updateOrganisation = async (_, args, ctx) => {
  const { input } = args

  const updatedOrg = await Promise.all(
    input.map(async organisation => {
      const updateOrg = await Organisation.query().findById(organisation.id)
      Object.assign(updateOrg, organisation)
      await new Organisation(omitBy(updateOrg, isNull)).saveGraph()
      return organisation.id
    }),
  )

  return await Organisation.query().whereIn('id', updatedOrg)
}

const deleteOrganisation = async (_, { id }, ctx) => {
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
