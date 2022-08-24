/*eslint-disable */

const { logger } = require('@coko/server')
const { useTransaction } = require('@coko/server')
const { startServer } = require('pubsweet-server')

const { User } = require('@pubsweet/models')

;(async () => {
  const server = await startServer()

  const input = {
    username: 'vig22',
    email: 'vig22@gmail.com',
    surname: '22',
    givenName: 'vig22',
  }

  logger.info('hashing password...')

  useTransaction(async trx => {
    input.passwordHash = await User.hashPassword('Heyy@123')
    const user = await User.query(trx).insert(input)
    // console.log(user)
    return user
  })

  server.close()
})()
