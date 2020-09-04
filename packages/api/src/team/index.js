const resolvers = require('./team.resolvers')
const models = require('ncbi-data-model')

module.exports = {
  model: models.TeamMember,
  resolvers,
}
