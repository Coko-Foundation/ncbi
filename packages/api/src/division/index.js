/* eslint-disable global-require */
const models = require('ncbi-data-model')

module.exports = {
  model: models.Division,
  typeDefs: require('../graphqlLoaderUtil')('division/division.graphql'),
}
