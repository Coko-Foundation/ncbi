const { logger } = require('@coko/server')
const { Team } = require('@pubsweet/models')

const globalTeams = {
  sysAdmin: {
    role: 'sysAdmin',
    name: 'SysAdmin',
  },
}

const makeTeam = async teamData => {
  const { role, name } = teamData

  logger.info(`>>> Checking if ${role} team exists...`)

  const team = await Team.query().findOne({
    global: true,
    role,
  })

  if (team) {
    logger.info(`>>> ${role} team found`)
    return
  }

  logger.info(`>>> ${role} team not found. Creating...`)

  try {
    await Team.query().insert({
      global: true,
      name,
      role,
    })

    logger.info(`>>> ${role} team successfully created.`)
  } catch (e) {
    logger.error(e)
    process.kill(process.pid)
  }
}

const seed = async () => {
  console.log('') /* eslint-disable-line no-console */
  logger.info('### CREATING GLOBAL TEAMS ###')

  await makeTeam(globalTeams.sysAdmin)
}

module.exports = seed
