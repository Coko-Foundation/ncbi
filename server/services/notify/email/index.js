const { rejectUsers, verifyUsers } = require('./types')

const mapper = {
  rejectUsers,
  verifyUsers,
}

const email = async (type, context) => {
  if (!mapper[type])
    throw new Error(`${type} is not a valid email notification type`)

  await mapper[type](context)
}

module.exports = email
