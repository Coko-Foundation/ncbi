/* eslint-disable global-require */
module.exports = {
  resolvers: require('./file.resolvers'),
  typeDefs: require('../graphqlLoaderUtil')('file/file.graphql'),
}
