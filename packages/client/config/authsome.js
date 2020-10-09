const permissions = {
  // eslint-disable-next-line consistent-return
  // before: async (userId, operation, object, context) => {
  //   if (
  //     userId === undefined &&
  //     (operation === 'create' || operation === 'read') &&
  //     (object === 'User' || object.type === 'user')
  //   ) {
  //     return true // it's a signup operation
  //   }

  //   return true
  //   // const user = await getUser(userId, operation, context)
  //   // if (user.admin) return true
  // },
  create: (userId, operation, object, context) => true,
  read: async (userId, operation, object, context) => true,
  update: async (userId, operation, object, context) => true,
  delete: async (userId, operation, object, context) => true,
}

module.exports = permissions
