/* eslint-disable global-require */
const models = require('ncbi-data-model')

module.exports = {
  model: models.Organisation,
  resolvers: require('./organisation.resolvers'),
  typeDefs: require('../graphqlLoaderUtil')(
    'organisation/organisation.graphql',
  ),
}
