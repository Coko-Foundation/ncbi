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
}

module.exports = TeamMemberFactory
