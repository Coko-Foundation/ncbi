/* eslint-disable no-return-await */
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

  console.log(input)
  const organisation = await OrganisationService.createWithTeamsAndUsers(
    { ...input },
    'adminOrganisation',
  )

  return await organisation.getWithTeamsAndUsers()
}

const updateOrganisation = async (_, args, ctx) => {
  const { input, id } = args

  const updateOrg = await Organisation.query().findById(id)
  Object.assign(updateOrg, input)

  const updatedOrg = await updateOrg.saveGraph()
  return updatedOrg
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
