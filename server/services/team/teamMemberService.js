/* eslint-disable no-unused-vars */
/* eslint-disable no-return-await */

const { TeamMember } = require('@pubsweet/models')

class TeamMemberService {
  constructor() {
    this.query = TeamMember.query()
  }

  setUsers(users) {
    this.users = users
  }

  setTeams(teams) {
    this.teams = teams.map(tm => tm.teamModel)
  }

  async getTeamsOfUsers() {
    const teams = await this.query
      .whereIn(
        'team_id',
        this.teams.map(team => team.id),
      )
      .andWhere(builderQuery => {
        if (this.users.length > 0) {
          builderQuery.whereIn(
            'user_id',
            this.users.map(user => user.id),
          )
        }
      })

    const usersTeams = {}

    teams.forEach(team => {
      const teamId = this.teams.find(tm => tm.id === team.teamId)

      if (usersTeams[team.userId]) {
        usersTeams[team.userId].push(teamId)
      } else {
        usersTeams[team.userId] = [teamId]
      }
    })

    return usersTeams
  }
}

module.exports = TeamMemberService
