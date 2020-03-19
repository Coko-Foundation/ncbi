const logger = require('@pubsweet/logger')
const { User } = require('@pubsweet/models')

const createAdmin = async userData => {
  logger.info('Creating user', userData.username)
  const usr = await User.query()
  if (usr.length === 0) {
    const user = new User(userData)
    await user.save()

    logger.info(`Successfully added user: ${user.username}`)
    return user
  }
  return false
}

module.exports = createAdmin
