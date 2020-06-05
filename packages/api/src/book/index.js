/* eslint-disable global-require */
const models = require('ncbi-data-model')

module.exports = {
  model: models.Book,
  resolvers: require('./book.resolvers'),
  typeDefs: require('../graphqlLoaderUtil')('book/book.graphql'),
}
