/* eslint-disable no-return-await */
const config = require('config')
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')
const { model: User } = require('@pubsweet/model-user')

const SearchService = require('../search/searchService')

class OrganisationService {
  constructor(data) {
    this.organisationModel = new Organisation(data)
  }

  async getTeams() {
    this.teams = await Team.query().where({
      object_id: this.organisationModel.id,
      object_type: this.organisationModel.type,
    })
    return this.teams
  }

  async getUsers(searchOptions) {
    const users = await TeamMember.query()
      .whereIn(
        'team_id',
        this.teams.map(team => team.id),
      )
      .map(teamMember => teamMember.userId)

    const service = new SearchService(
      User,
      Object.assign(searchOptions, {
        filter: [{ whereIn: ['id', users] }],
      }),
    )
    const results = await service.search()

    return { metadata: service.metadata, results }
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

  static async getWithTeamsAndUsers(data) {
    const service = new OrganisationService(data)
    const organisationWithTeamsAndUsers = await service.organisationModel.getTeams()

    organisationWithTeamsAndUsers.teams = await Promise.all(
      organisationWithTeamsAndUsers.teams.map(
        async team =>
          await Team.query()
            .findById(team.id)
            .eager('members')
            .debug(),
      ),
    )

    return organisationWithTeamsAndUsers
  }
}

module.exports = OrganisationService
