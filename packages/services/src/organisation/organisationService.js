/* eslint-disable no-throw-literal */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

const TeamService = require('../team/teamService')

class OrganisationService {
  constructor(data) {
    this.organisationModel = new Organisation(data)
  }

  async getTeams() {
    this.teams = await TeamService.findByObject({
      object_id: this.organisationModel.id,
      object_type: 'Organisation',
    })
    return this.teams
  }

  /* Factory Create Organisation Services */

  static async getWithTeamsAndUsers(data) {
    const service = new OrganisationService(data)

    const organisationWithTeamsAndUsers = await service.organisationModel.getTeams()

    organisationWithTeamsAndUsers.teams = await Promise.all(
      organisationWithTeamsAndUsers.teams.map(
        async team =>
          await Team.query()
            .findById(team.id)
            .eager('members'),
      ),
    )
    return organisationWithTeamsAndUsers
  }

  static async getOrganization(data) {
    const organization = await Organisation.query().findOne(data)

    const organizationService = new OrganisationService(organization)
    return organizationService
  }
}

module.exports = OrganisationService
