const { rule } = require('@coko/server/authorization')

const permissions = {
  // Query: {
  //   myQuery: rule()(async (parent, args, ctx, info) => {
  //     // my auth logic here
  //   }),
  //   // using provided helpers
  //   anotherQuery: isAdmin,
  //   yetAnotherQuery: isAuthenticated,
  // },
  // Mutation: {
  //   myMutation: rule()(async (parent, args, ctx, info) => {
  //     // my other auth logic here
  //   }),
  // },
}

module.exports = permissions
