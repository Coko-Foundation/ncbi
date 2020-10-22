/* eslint-disable global-require */
const models = require('ncbi-data-model')

module.exports = {
  model: models.Errors,
  resolvers: require('./error.resolvers'),
  typeDefs: require('../graphqlLoaderUtil')('error/error.graphql'),
}
