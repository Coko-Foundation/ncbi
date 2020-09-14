const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')
const SearchService = require('../search/searchService')
const TeamService = require('./teamService')

class TeamUserService {
  constructor(data, options = {}) {
    this.data = data

    this.showMetadata = (options || {}).showMetadata
    this.searchOptions = {
      filter: (options || {}).filter || [],
      join: [
        {
          innerJoin: [
            'users',
            query => {
              query.on('users.id', '=', 'team_members.user_id')
            },
          ],
        },
      ],
      skip: (options || {}).skip ? options.skip : 0,
      sort: { direction: 'asc', field: ['username'] },
      take: (options || {}).take ? options.take : -1,
    }

    if (options.search && options.search.criteria[0].operator.fullSearch) {
      this.searchOptions.filter.push({
        whereRaw: [
          `users.${options.search.criteria[0].field} @@ to_tsquery(?)`,
          [`${options.search.criteria[0].operator.fullSearch}:*`],
        ],
      })
    }
  }

  async find({ filter = null }) {
    const orgTeams = await TeamService.findByObject(this.data)
    this.searchOptions.filter.push({
      whereIn: ['team_id', [orgTeams[0].id]],
    })

    if (filter) {
      this.searchOptions.filter = this.searchOptions.filter.concat(filter)
    }

    const service = new SearchService(TeamMember, this.searchOptions)
    const results = await service.search([
      'team_members.status',
      'team_members.teamId',
      'users.id',
      'users.admin',
      'users.email',
      'users.username',
      'users.given_name',
      'users.surname',
      'users.document',
    ])

    return this.showMetadata || this.showMetadata === undefined
      ? {
          metadata:
            results.length > 0
              ? service.metadata
              : { skip: 0, take: 10, total: 0 },
          results: results.length > 0 ? results : [],
        }
      : results
  }
}

module.exports = TeamUserService
