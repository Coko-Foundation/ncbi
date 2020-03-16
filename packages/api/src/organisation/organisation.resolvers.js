/* eslint-disable no-return-await */

const pickBy = require('lodash/pickBy')
const identity = require('lodash/identity')
const { OrganisationService, SearchService } = require('ncbi-data-services')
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
  const { id } = args

  const organisationService = new OrganisationService({ id })
  return await organisationService.getWithTeamsAndUsers()
}

const createOrganisation = async (_, args, ctx) => {
  const { input } = args

  const organisation = await OrganisationService.createWithTeamsAndUsers(
    { ...input },
    'adminOrganisation',
  )

  return await organisation.getWithTeamsAndUsers()
}

const updateOrganisation = async (_, args, ctx) => {
  const { input } = args

  const updatedOrg = await Promise.all(
    input.map(async organisation => {
      const updateOrg = await Organisation.query().findById(organisation.id)

      Object.assign(updateOrg, organisation)
      await new Organisation(pickBy(updateOrg, identity)).saveGraph()
      return organisation.id
    }),
  )

  return await Organisation.query().whereIn('id', updatedOrg)
}

const deleteOrganisation = async (_, { id }, ctx) => {
  const foundOrg = await Organisation.query().findById(id)

  await foundOrg.delete()
  return { id }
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
