/* eslint-disable no-return-await */
const config = require('config')
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

class OrganisationService {
  constructor(data) {
    this.organisationModel = new Organisation(data)
  }

  async getWithTeamsAndUsers() {
    const organisationWithTeamsAndUsers = await this.organisationModel.getTeams()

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

  async save() {
    return await this.organisationModel.save()
  }

  /* Factory Create Organisation Services */

  static create(data) {
    const service = new OrganisationService(data)

    return service.save()
  }

  static async createWithTeamsAndUsers({ users, ...data }, role) {
    /* Create Organisation */
    const service = new OrganisationService(data)
    await service.save()

    /* Create Teams for specific organisation */
    if (users) {
      const members = await Promise.all(users.map(id => ({ user: { id } })))

      await Team.query().upsertGraphAndFetch(
        {
          members,
          name: config.authsome.teams[role].name,
          objectId: service.organisationModel.id,
          objectType: 'Organisation',
          role,
        },
        { relate: true, unrelate: true },
      )
    }

    return service
  }
}

module.exports = OrganisationService
