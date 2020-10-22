/* eslint-disable global-require */
// const models = require('../../../data-model/src')

module.exports = {
  // model: models.Division,
  typeDefs: require('../graphqlLoaderUtil')('division/division.graphql'),
}
