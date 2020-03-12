/* eslint-disable global-require */
const models = require('ncbi-data-model')

console.log(models)

module.exports = {
  model: models,
  resolvers: require('./organisation.resolvers'),
  typeDefs: require('../graphqlLoaderUtil')(
    'organisation/organisation.graphql',
  ),
}
