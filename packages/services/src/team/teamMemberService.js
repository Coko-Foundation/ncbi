/* eslint-disable no-unused-vars */
/* eslint-disable no-return-await */
const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')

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

  async updateStatus(currentStatus, newStatus) {
    if (this.users.length > 0) {
      this.query.whereIn('user_id', this.users)
    }

    const teamIds = this.teams.map(team => team.id)

    return await this.query
      .patch({ status: newStatus })
      .andWhere(builderQuery => {
        builderQuery.where({ status: currentStatus })
        builderQuery.whereIn('team_id', teamIds)
      })
  }

  async updateAllStatuses(status) {
    const teamIds = this.teams.map(team => team.id)

    return await this.query
      .patch({ status })
      .whereIn('team_id', teamIds)
      .andWhere(builderQuery => {
        builderQuery.whereNot({ status: 'unverified' })
        if (this.users.length > 0) {
          builderQuery.whereIn('user_id', this.users)
        }
      })
  }

  async deleteUnverifiedMember() {
    await this.query.delete().where(builderQuery => {
      if (this.users.length > 0) {
        builderQuery.whereIn('user_id', this.users)
      }
      builderQuery.where({ status: 'unverified', team_id: this.teams[0].id })
    })
  }
}

module.exports = TeamMemberService
