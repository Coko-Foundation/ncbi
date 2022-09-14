/*eslint-disable */

const { logger } = require('@coko/server')
const { User, Team } = require('@pubsweet/models')

const addSeedFactory = require('../server/services/dbSeederFactory')

/**
 * @dev CMD arguements
 *      [2] operationType - [create,addToTeams] (required)
 *
 *      --> when [2] = create
 *               [3] - user email (required)
 *               [4] - global role [sysAdmin,pdf2xmlVendor]
 *
 *      --> when [2] = addToTeams
 *               [3] - username (required)
 *               [4] - organisation Id (required)
 *               [5] - organisation role [editor, orgAdmin] (default : editor)
 *               [6] - book id
 *               [7] - book role (default: editor)
 *
 */

;(async () => {
  try {
    const seeder = await addSeedFactory()
    const bookRoles = ['author', 'editor', 'previewer']
    const orgRoles = ['editor', 'orgAdmin']
    const globalRoles = ['sysAdmin', 'pdf2xmlVendor']
    const operationType = process.argv[2]
    const checkRoles = (type, role) => {
      let index = -1
      if (type === 'book') {
        index = bookRoles.findIndex(
          fn => fn.toLowerCase() === role.toLowerCase(),
        )
      } else if (type === 'org') {
        index = orgRoles.findIndex(
          fn => fn.toLowerCase() === role.toLowerCase(),
        )
      } else if ((type = 'global')) {
        index = globalRoles.findIndex(
          fn => fn.toLowerCase() === role.toLowerCase(),
        )
      }
      return {
        index,
        isTrue: index >= 0,
      }
    }

    if (operationType == 'create') {
      const email = process.argv[3] || 'randomUser@gmail.com'
      const username = email.split('@')[0]
      const passwordHash = await User.hashPassword('Password@123')
      const globalRole = process.argv[4] || ''
      const data = {
        passwordHash,
        username,
        email,
        givenName: username,
        surname: 'seed',
      }
      const userResp = await seeder.insert('user', data)
      if (userResp)
        logger.info(`[seedUser | ${operationType}]: User created successfully`)
      const { index: globalRoleIndex, isTrue: isGlobalRoleTrue } = checkRoles(
        'global',
        globalRole,
      )
      if (isGlobalRoleTrue) {
        const selectedGlobalRole = isGlobalRoleTrue
          ? globalRoles[globalRoleIndex]
          : globalRoles[0]
        teamData = await Team.query().where('role', selectedGlobalRole)
        teamMemberData = {
          status: 'enabled',
          teamId: teamData[0].id,
          userId: userResp.id,
        }
        let globalTeamResp = await seeder.insert('teamMember', teamMemberData)
        // console.log(globalTeamResp)
        if (globalTeamResp)
          logger.info(
            `[seedUser | ${operationType}]: User made ${selectedGlobalRole} successfully`,
          )
      }

      // if (resp) console.log(JSON.stringify(resp))

      return true
    } else if (operationType == 'addToTeams') {
      const username = process.argv[3]
      const orgId = process.argv[4]
      const orgRole = process.argv[5] || 'editor'
      const bookId = process.argv[6] || ''
      const bookRole = process.argv[7]
      const user = await User.query()
        .select('id', 'username')
        .where('username', username)
      const { index: orgRoleIndex, isTrue: isOrgRoleTrue } = checkRoles(
        'org',
        orgRole,
      )

      const selectedOrgRole = isOrgRoleTrue
        ? orgRoles[orgRoleIndex]
        : orgRoles[0]

      teamRole = await Team.query()
        .where('object_id', orgId)
        .where('role', selectedOrgRole)
      teamUser = await Team.query()
        .where('object_id', orgId)
        .where('role', 'user')

      const editorData = {
        status: 'enabled',
        teamId: teamRole[0].id,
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
        const { index: bookRoleIndex, isTrue: isBookRoleTrue } = checkRoles(
          'book',
          bookRole,
        )
        const selectedBookRole = isBookRoleTrue
          ? bookRoles[bookRoleIndex]
          : bookRoles[1]
        bookTeamRole = await Team.query()
          .where('object_id', bookId)
          .where('role', selectedBookRole)
        const bookData = {
          status: 'enabled',
          teamId: bookTeamRole[0].id,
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
