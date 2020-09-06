const models = require('ncbi-data-model')
const resolvers = require('./user.resolvers')
const graphql = require('../graphqlLoaderUtil')

module.exports = {
  model: models.User,
  resolvers,
  typeDefs: graphql('user/user.graphql'),
}
