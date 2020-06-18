const models = require('ncbi-data-model')
const graphql = require('../graphqlLoaderUtil')
const resolvers = require('./fileVersion.resolvers')

module.exports = {
  model: models.bookComponent,
  resolvers,
  typeDefs: graphql('fileVersion/fileVersion.graphql'),
}
