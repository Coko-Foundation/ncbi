const { rule, isAuthenticated } = require('@coko/server/authorization')

const isSysAdmin = rule()(async (parent, args, ctx, info) => {
  const UserModel = ctx.connectors.User.model
  const user = await UserModel.query().findById(ctx.user)
  return user.hasGlobalRole('sysAdmin')
})

const permissions = {
  Query: {
    currentUser: isAuthenticated,
  },
  Mutation: {
    createOrganisation: isSysAdmin,
  },
}

module.exports = permissions
