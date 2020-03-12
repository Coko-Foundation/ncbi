/* eslint-disable global-require */
const models = require('ncbi-data-model')

console.log(models)

module.exports = {
  typeDefs: require('../graphqlLoaderUtil')('common/common.graphql'),
}
