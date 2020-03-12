const merge = require('lodash/merge')
const organisation = require('./organisation')
const common = require('./common')

module.exports = {
  resolvers: merge({}, organisation.resolvers, common.resolvers),
  typeDefs: [common.typeDefs, organisation.typeDefs].join(' '),
}
