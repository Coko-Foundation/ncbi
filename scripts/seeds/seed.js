const { logger } = require('@coko/server')
const { Team, TeamMember, User, Organisation } = require('@pubsweet/models')
const { transaction } = require('objection')

const fsPromises = require('fs').promises
/**
 * GLOBAL TEAMS
 */

const globalTeams = {
  sysAdmin: {
    role: 'sysAdmin',
    name: 'SysAdmin',
  },
  pdf2xmlvendor: {
    role: 'pdf2xmlVendor',
    name: 'PDF2XMLVendor',
  },
}

const createTeam = async teamData => {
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

const seedGlobalTeams = async () => {
  console.log('') /* eslint-disable-line no-console */
  logger.info('### CREATING GLOBAL TEAMS ###')

  await createTeam(globalTeams.sysAdmin)
  await createTeam(globalTeams.pdf2xmlvendor)
}

/**
 * ADMIN USER
 */

const createAdmin = async userData => {
  logger.info('Creating user', userData.username)

  const allUsers = await User.query()
  const usersExist = allUsers.length > 0

  if (!usersExist) {
    try {
      return transaction(User.knex(), async trx => {
        const user = new User(userData)
        await user.save()
        logger.info(`Successfully added user: ${user.username}`)

        const sysAdminTeam = await Team.query(trx).findOne({
          global: true,
          role: 'sysAdmin',
        })

        await TeamMember.query(trx).insert({
          userId: user.id,
          teamId: sysAdminTeam.id,
        })

        logger.info(
          `Successfully added user ${user.username} to the SysAdmin team`,
        )

        return user
      })
    } catch (e) {
      throw new Error(e)
    }
  }

  return false
}

const seedOrganizations = async () => {
  const allOrganizations = await Organisation.query()
  const organizationsExist = allOrganizations.length > 0

  if (!organizationsExist) {
    try {
      return transaction(User.knex(), async trx => {

        const publisherFile = await fsPromises.readFile(
          `${__dirname}/importData/publishers.csv`,
          'utf-8',
        )

        const publishersList = publisherFile
          .split('\n')
          .map(line => line.split(','))

        publishersList.shift() // remove first row

        const futureOrganisations = publishersList.map(
          async ([abbreviation, id, workflows, name]) => {
            const workflowList = workflows.split(' ')

            return createOrg(name.trim(), id, abbreviation, workflowList)
          },
        )

        await Promise.all(futureOrganisations)
      })
    } catch (e) {
      throw new Error(e)
    }
  }

  return false
}

const createOrg = async (name, publisherId, abbreviation, workflowList) => {
  const funders = ['nap', 'nih', 'wt']

  const authorNotFunderOrPublisher = [
    'Borgaonkar',
    'irwig',
    'lactmeded',
    'livertoxed',
    'marog',
    'pammarcus',
    'peter',
    'pglas',
  ]

  if (authorNotFunderOrPublisher.includes(abbreviation)) return

  const type = funders.includes(abbreviation) ? 'funder' : 'publisher'

  const word = workflowList.includes('word')
  const xml = workflowList.includes('xml')
  const pdf = workflowList.includes('pdf')
  const collections = workflowList.includes('collection')

  const organisation = await Organisation.create({
    email: 'booksauthors@ncbi.nlm.nih.gov',
    name,
    publisherId,
    abbreviation,
    settings: {
      collections,
      word,
      xml,
      pdf,
      type,
    },
  })

  logger.info(`Created organization ${name}, '${abbreviation}'`)

  const teams = [
    {
      role: 'sysAdmin',
      members: [
        {
          status: 'enabled',
          user: { id: this.ownerId },
        },
      ],
    },
  ]

  await Promise.all(
    teams.map(async team => {
      const foundTeam = await Team.query().findOne({
        objectId: organisation.id,
        objectType: 'Organisation',
        role: team.role,
      })

      await Team.query()
        .upsertGraphAndFetch(
          {
            id: foundTeam.id,
            ...team,
          },
          { eager: 'members.user.teams', relate: true, unrelate: false },
        )
        .eager('members.user.teams')
    }),
  )
}

const seedAdmin = async () => {
  const {
    ADMIN_USERNAME: username,
    ADMIN_PASSWORD: password,
    ADMIN_EMAIL: email,
  } = process.env

  if (!password) throw new Error('No password provided!')
  const passwordHash = await User.hashPassword(password)

  createAdmin({ username, passwordHash, email })
}

const run = async () => {
  await seedGlobalTeams()
  await seedAdmin()
  await seedOrganizations()
}

module.exports = run
