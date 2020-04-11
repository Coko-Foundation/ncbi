/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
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
    const users = await TeamMember.query().whereIn(
      'team_id',
      this.teams.map(team => team.id),
    )

    const userIds = users.map(teamMember => teamMember.userId)

    searchOptions.filter = [{ whereIn: ['id', userIds] }]

    if (
      searchOptions.search &&
      searchOptions.search.criteria[0].operator.fullSearch
    ) {
      searchOptions.filter.push({
        whereRaw: [
          `${searchOptions.search.criteria[0].field} @@ to_tsquery(?)`,
          [`${searchOptions.search.criteria[0].operator.fullSearch}:*`],
        ],
      })
    }

    delete searchOptions.search
    const service = new SearchService(User, searchOptions)
    const SearchResult = await service.search()

    const results = SearchResult.map(user => {
      const { status } = users.find(usr => usr.userId === user.id)

      if (status === 'unverified') {
        user.verified = false
        user.status = false
      }
      if (status === 'enabled' || status === 'disabled') {
        user.verified = true
        user.status = status === 'enabled'
      }

      user.teams = (user.teams || []).filter(team => team.role !== 'user')
      return user
    })

    return { metadata: service.metadata, results }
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
}

module.exports = OrganisationService
