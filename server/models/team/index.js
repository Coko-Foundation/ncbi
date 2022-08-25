const { Team } = require('@pubsweet/models')
const model = require('./teamMember')

module.exports = {
  model,
  modelName: 'TeamMember',
  modelLoaders: {
    teamsPerObject: async objectId => {
      const results = await Team.query()
        .whereIn('objectId', objectId)
        .eager('[members.[user, alias]]')

      return [results]
    },
  },
}
