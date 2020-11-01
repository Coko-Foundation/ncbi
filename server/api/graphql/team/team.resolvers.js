/* eslint-disable no-underscore-dangle */
/* eslint-disable no-param-reassign */
const eager = '[members.[user, alias]]'
module.exports = {
  Query: {
    async sysAdmins(_, { status }, ctx) {
      status = status === undefined ? 'onlyEnabledUsers' : status
      return ctx.connectors.Team.fetchAll(
        {
          role: 'sysAdmin',
        },
        ctx,
        { eager: `[members(${status}).[user, alias]]` },
      )
    },
    teams(_, { where }, ctx) {
      where = where || {}
      if (where.users) {
        const { users } = where
        delete where.users
        where._relations = [{ ids: users, relation: 'users' }]
      }

      if (where.alias) {
        const { alias } = where
        delete where.alias
        where._relations = [{ object: alias, relation: 'aliases' }]
      }

      return ctx.connectors.Team.fetchAll(where, ctx, { eager })
    },
  },
}
