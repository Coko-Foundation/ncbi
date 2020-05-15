/* eslint-disable no-return-await */
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

class TeamService {
  constructor(data) {
    this.data = data
    this.teamModel = new Team(data)
  }

  async find() {
    this.teamModel = await Team.query().findOne(this.data)
  }

  get id() {
    return this.teamModel.id
  }

  get role() {
    return this.teamModel.role
  }

  static async findByObject(data) {
    const teams = await Team.query().where(data)

    const teamService = Promise.all(teams.map(team => new TeamService(team)))

    return teamService
  }

  static async create(modelService) {
    const { model } = modelService
    const teams = Object.keys(modelService.defaultTeams)
    await Promise.all(
      teams.map(async team => {
        const tm = await Team.query().upsertGraphAndFetch({
          name: modelService.defaultTeams[team].name,
          objectId: model.id,
          objectType: model.type,
          role: team,
        })
        return tm
      }),
    )

    const teamService = Promise.all(teams.map(team => new TeamService(team)))

    return teamService
  }
}

module.exports = TeamService
