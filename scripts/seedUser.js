/*eslint-disable */

const { logger } = require('@coko/server')
const { User } = require('@pubsweet/models')

const addSeedFactory = require('../server/services/dbSeederFactory')
const url =
  'http://localhost:3020/organizations/757ef2a7-94e4-423e-9e4d-686482c98d7a/bookmanager/582a9ba8-6d02-4c88-8154-cfc1b820af6f'
;(async () => {
  try {
    const seeder = await addSeedFactory()
    const operationType = process.argv[2]

    if (operationType == 'create') {
      const email = process.argv[3] || 'randomUser@gmail.com'
      const username = email.split('@')[0]
      const passwordHash = await User.hashPassword('Password@123')
      // console.log(passwordHash)
      const data = {
        passwordHash,
        username,
        email,
        givenName: username,
        surname: 'seed',
      }
      const resp = await seeder.insert('user', data)
      // console.log(resp)
      // resp = JSON.parse(resp)

      if (resp) console.log(JSON.stringify(resp))
      return true
    } else if (operationType == 'addToTeams') {
      const userId = process.argv[3]
      const orgId = process.argv[4]
      const bookId = process.argv[5]
      console.log(`userId: ${userId}`)
      console.log(`orgId: ${orgId}`)
      console.log(`bookId: ${bookId}`)
      const teamData = {
        objectId: orgId,
        objectType: 'Organisation',
        type: 'team',
        role: 'editor',
        name: 'Editor',
        global: false,
      }
      const team = await seeder.insert('team', teamData)
      const teamMemberData = {
        status: 'enabled',
        teamId: team.id,
        userId: userId,
      }
      const team_members = await seeder.insert('teamMember', teamMemberData)
    } else {
      throw new Error('Invalid Operation Type')
    }
    return true
  } catch (err) {
    logger.error(err)
    return false
  }
})()
