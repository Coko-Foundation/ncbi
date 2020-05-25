/* eslint-disable no-throw-literal */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
// const config = require('config')
const { model: Book } = require('ncbi-data-model/src/book')
const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')

const SearchService = require('../search/searchService')

const teams = {
  author: {
    name: 'Author',
  },
  // copyeditor: {
  //   name: 'Copy Editor',
  // },
  editor: {
    name: 'Editor',
  },
  // peerReviewer: {
  //   name: 'Peer Reviewer',
  // },
  Previewer: {
    name: 'Previewer',
  },
}

class BookService {
  constructor(data) {
    this.baseModel = new Book(data)
    this.defaultTeams = teams
  }

  async save() {
    return await this.baseModel.save()
  }
  get model() {
    return this.baseModel
  }

  async getTeams() {
    this.teams = await Team.query().where({
      object_id: this.baseModel.id,
      object_type: this.baseModel.type,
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
        {
          where: ['status', 'enabled'],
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
}

module.exports = BookService
