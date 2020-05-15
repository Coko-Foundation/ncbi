/* eslint-disable no-throw-literal */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')
// const { model: User } = require('@pubsweet/model-user')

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
    searchOptions.join = [
      {
        innerJoin: [
          'users',
          query => {
            query.on('users.id', '=', 'team_members.user_id')
          },
        ],
      },
    ]

    try {
      searchOptions.filter = [
        {
          whereIn: [
            'team_id',
            [this.teams.find(team => team.role === 'user').id],
          ],
        },
      ]
    } catch (error) {
      throw 'There is no Role user for that Organization'
    }

    if (
      searchOptions.search &&
      searchOptions.search.criteria[0].operator.fullSearch
    ) {
      searchOptions.filter.push({
        whereRaw: [
          `users.${searchOptions.search.criteria[0].field} @@ to_tsquery(?)`,
          [`${searchOptions.search.criteria[0].operator.fullSearch}:*`],
        ],
      })
    }

    delete searchOptions.search
    const service = new SearchService(TeamMember, searchOptions)
    const SearchResult = await service.search([
      'team_members.status',
      'users.id',
      'users.admin',
      'users.email',
      'users.username',
      'users.given_name',
      'users.surname',
      'users.document',
    ])

    const results = SearchResult.map(user => {
      if (user.status === 'unverified') {
        user.verified = false
        user.status = false
      }
      if (user.status === 'enabled' || user.status === 'disabled') {
        user.verified = true
        user.status = user.status === 'enabled'
      }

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
