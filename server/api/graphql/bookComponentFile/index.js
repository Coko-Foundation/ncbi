const graphql = require('../graphqlLoaderUtil')
const resolvers = require('./bookComponentFile.resolvers')

module.exports = {
  resolvers,
  typeDefs: graphql('bookComponentFile/bookComponentFile.graphql'),
}
