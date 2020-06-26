/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const pick = require('lodash/pick')
const isEmpty = require('lodash/isEmpty')
const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')

const SearchService = require('../search/searchService')

const TeamService = require('./teamService')
const TeamMemberService = require('./teamMemberService')

class TeamMemberFactory {
  /* 
  Factory Create Organisation Services
  Given an ObjectID and Role assigns users to this Role
  */
  static async assign(teamObject, users) {
    const teams = await Team.query().where(
      pick(teamObject, ['objectId', 'objectType']),
    )
    const teamIds = teams.map(team => team.id)
    const foundTeam = teams.find(team => team.role === teamObject.role)

    const join = [
      {
        innerJoin: [
          'teams',
          query => {
            query.on('teams.id', '=', 'team_members.team_id')
          },
        ],
      },
    ]

    const filter = [
      { whereIn: ['team_id', teamIds] },
      { where: ['status', 'enabled'] },
    ]

    const having = {
      query: 'bool_or(role = ?::varchar) IS NOT TRUE',
      value: [foundTeam.role],
    }

    const service = new SearchService(TeamMember, {
      filter,
      groupBy: 'user_id',
      having,
      join,
    })
    const filteredAssignedUsers = (await service.search(['user_id'])).map(
      filtered => filtered.userId,
    )

    const insertIds = isEmpty(users)
      ? filteredAssignedUsers
      : users.filter(userId => filteredAssignedUsers.includes(userId))

    const objectInsert = insertIds.map(userId => ({
      status: 'enabled',
      teamId: foundTeam.id,
      userId,
    }))

    await TeamMember.query().insert(objectInsert)
    return foundTeam
  }

  /* 
  Factory  change status of the user on specific team (objectId, role)
  Given team , users, oldStatus, newStatus 
  returns the updated teamMembers
  */
  static async changeStatus(team, users = [], currentStatus, newStatus) {
    const teamService = await TeamService.findByObject(team)

    const teamMemberService = new TeamMemberService()
    teamMemberService.setUsers(users)
    teamMemberService.setTeams(teamService)

    const teamMember = await teamMemberService.updateStatus(
      currentStatus,
      newStatus,
    )

    return teamMember
  }

  /* 
  Factory reject users check if user needs deletion on user Table and returns users
  */
  static async rejectUsers(organisationId, users = []) {
    const teamService = await TeamService.findByObject({
      object_id: organisationId,
      object_type: 'Organisation',
      role: 'user',
    })

    const teamMemberService = new TeamMemberService()
    teamMemberService.setUsers(users)
    teamMemberService.setTeams(teamService)

    const usersForDeletion = (
      await TeamMember.query()
        .select(['user_id'])
        .count('user_id')
        .innerJoin('teams', 'teams.id', 'team_members.team_id')
        .where({ object_type: 'Organisation', role: 'user' })
        .groupBy('user_id')
        .havingRaw("count('user_id') = ?", [1])
    ).map(user => user.userId)

    await teamMemberService.deleteUnverifiedMember()

    return usersForDeletion
  }

  /* Get Users of an Organization */
  static async getOrganizationUsers(searchOptions, organizationId) {
    const orgTeams = await TeamService.findByObject({
      object_id: organizationId,
      object_type: 'Organisation',
      role: 'user',
    })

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

    searchOptions.filter = [
      {
        whereIn: ['team_id', [orgTeams[0].id]],
      },
    ].concat(searchOptions.filter || [])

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
    const results = await service.search([
      'team_members.status',
      'users.id',
      'users.admin',
      'users.email',
      'users.username',
      'users.given_name',
      'users.surname',
      'users.document',
    ])

    return { metadata: service.metadata, results }
  }

  /* Get Users of a Book */
  static async getBookTeamUsers(bookId, role) {
    const bookTeams = await TeamService.findByObject({
      object_id: bookId,
      object_type: 'book',
      role,
    })

    const searchOptions = {
      skip: 0,
      take: 10,
    }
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

    searchOptions.filter = [
      {
        whereIn: ['team_id', bookTeams.map(team => team.teamModel.id)],
      },
      {
        where: ['status', 'enabled'],
      },
    ].concat(searchOptions.filter || [])

    delete searchOptions.search
    const service = new SearchService(TeamMember, searchOptions)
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

    return { metadata: service.metadata, results }
  }

  /* Get Users of a Book */
  static async getBookComponentTeamUsers(bookComponentId) {
    const bookTeams = await TeamService.findByObject({
      object_id: bookComponentId,
      object_type: 'bookComponent',
    })

    const searchOptions = {
      skip: 0,
      take: 10,
    }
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

    searchOptions.filter = [
      {
        whereIn: ['team_id', bookTeams.map(team => team.teamModel.id)],
      },
      {
        where: ['status', 'enabled'],
      },
    ].concat(searchOptions.filter || [])

    delete searchOptions.search
    const service = new SearchService(TeamMember, searchOptions)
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

    return { metadata: service.metadata, results }
  }
}

module.exports = TeamMemberFactory
