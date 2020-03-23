/* eslint-disable no-return-await */
const config = require('config')
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

class OrganisationCreateService {
  constructor(data) {
    this.organisationModel = new Organisation(data)
  }

  async save() {
    return await this.organisationModel.save()
  }

  /* Factory Create Organisation Services */

  static create(data) {
    const service = new OrganisationCreateService(data)

    return service.save()
  }

  static async createWithTeamsAndUsers({ users, ...data }, role) {
    /* Create Organisation */
    const service = new OrganisationCreateService(data)
    await service.save()

    /* Create Teams for specific organisation */
    if (users) {
      const members = users.map(id => ({ user: { id } }))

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

module.exports = OrganisationCreateService
