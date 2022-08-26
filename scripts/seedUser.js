/*eslint-disable */

const { logger } = require('@coko/server')
const { User, Team } = require('@pubsweet/models')

const addSeedFactory = require('../server/services/dbSeederFactory')

;(async () => {
  try {
    const seeder = await addSeedFactory()
    const operationType = process.argv[2]

    if (operationType == 'create') {
      const email = process.argv[3] || 'randomUser@gmail.com'
      const username = email.split('@')[0]
      const passwordHash = await User.hashPassword('Password@123')
      const data = {
        passwordHash,
        username,
        email,
        givenName: username,
        surname: 'seed',
      }
      const resp = await seeder.insert('user', data)

      // if (resp) console.log(JSON.stringify(resp))
      if (resp)
        logger.info(`[seedUser | ${operationType}]: User created successfully`)
      return true
    } else if (operationType == 'addToTeams') {
      const username = process.argv[3]
      const orgId = process.argv[4]
      const bookId = process.argv[5]
      const user = await User.query()
        .select('id', 'username')
        .where('username', username)
      teamEditor = await Team.query()
        .where('object_id', orgId)
        .where('role', 'editor')
      teamUser = await Team.query()
        .where('object_id', orgId)
        .where('role', 'user')

      const editorData = {
        status: 'enabled',
        teamId: teamEditor[0].id,
        userId: user[0].id,
      }
      const userData = {
        status: 'enabled',
        teamId: teamUser[0].id,
        userId: user[0].id,
      }

      const team_user = await seeder.insert('teamMember', userData)
      const team_editor = await seeder.insert('teamMember', editorData)
      if (team_user && team_editor) {
        logger.info(
          `[seedUser |  ${operationType}]:  User added to the organisation`,
        )
      }
      if (bookId) {
        console.log('here inside bookId')
        bookEditor = await Team.query()
          .where('object_id', bookId)
          .where('role', 'editor')
        const bookData = {
          status: 'enabled',
          teamId: bookEditor[0].id,
          userId: user[0].id,
        }
        const book_editor = await seeder.insert('teamMember', bookData)
        if (book_editor) {
          logger.info(
            `[seedUser |  ${operationType}]:  User added to the book team`,
          )
        }
      }
    } else {
      throw new Error('Invalid Operation Type')
    }
    return true
  } catch (err) {
    logger.error(err)
    return false
  }
})()
