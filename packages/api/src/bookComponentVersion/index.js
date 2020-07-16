const models = require('ncbi-data-model')
const graphql = require('../graphqlLoaderUtil')
const resolvers = require('./bookComponentVersion.resolvers')

module.exports = {
  model: models.bookComponentVersion,
  resolvers,
  typeDefs: graphql('bookComponentVersion/bookComponentVersion.graphql'),
}
