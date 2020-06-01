const models = require('ncbi-data-model')
const graphql = require('../graphqlLoaderUtil')
const resolvers = require('./bookComponent.resolvers')

module.exports = {
  model: models.bookComponent,
  resolvers,
  typeDefs: graphql('bookComponent/bookComponent.graphql'),
}
