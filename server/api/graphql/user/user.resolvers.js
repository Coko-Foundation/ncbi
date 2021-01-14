/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const fetch = require('node-fetch')
const authentication = require('pubsweet-server/src/authentication')
const { parseString } = require('xml2js')

const forEach = require('lodash/forEach')

const useTransaction = require('../../../models/helpers/useTransaction')

const {
  TeamMemberFactory,
  TeamService,
  TeamMemberService,
} = require('../../../services')

const clientAuth = async (parent, __, ctx) => {
  const user = parent

  const OrganizationIds = (
    await ctx.connectors.Team.model
      .query()
      .withGraphJoined('members')
      .where({ userId: parent.id, role: 'orgAdmin' })
      .andWhere(builder => {
        return builder.whereNot({ status: 'unverified' })
      })
  ).map(team => team.objectId)

  return {
    isSysAdmin: !!user.admin,
    sysAdminFor: [],
    orgAdminFor: OrganizationIds,
  }
}

const validateUser = async (
  allUsers,
  { username, givenName, surname, email, ncbiAccountId },
) => {
  const errors = []

  forEach(allUsers, user => {
    if (user.username === username) {
      errors.push('username')
    }

    if (user.surname === surname && user.givenName === givenName) {
      errors.push('name')
    }

    if (user.email === email) {
      errors.push('email')
    }

    if (user.ncbiAccountId === ncbiAccountId) {
      errors.push('ncbi account')
    }
  })

  if (errors.length !== 0) {
    throw new Error(`User with same ${errors} already exists!`)
  }
}

const checkUser = async (_, { search, exclude }, ctx, info) =>
  await ctx.connectors.User.model
    .query()
    .where({ username: search })
    .limit(1)
    .first()

const loginNcbiUser = async (_, { cookie }, ctx, info) => {
  const ncbiUser = await getNcbiUserDetails(cookie)

  const user = await ctx.connectors.User.model
    .query()
    .where({ ncbiAccountId: ncbiUser.ncbiAccountId })
    .limit(1)
    .first()

  if (user === undefined) {
    return { token: null }
  }

  return { token: authentication.token.create(user) }
}

// NO AUTH
const updatePassword = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { currentPassword, newPassword } = input
  const User = ctx.connectors.User.model

  try {
    const u = await User.updatePassword(userId, currentPassword, newPassword)
    return u.id
  } catch (e) {
    throw new Error(e)
  }
}

const updateNcbiUser = async (
  _,
  { id, input: { givenName, surname, username, email, teams } },
  ctx,
) => {
  const User = ctx.connectors.User.model

  if (teams) {
    await Promise.all(
      teams.map(async tm => {
        return await ctx.connectors.Team.update(
          tm.id,
          {
            members: tm.members,
          },
          ctx,
          {
            unrelate: false,
            eager: 'members.user.teams',
          },
        )
      }),
    )
  }

  const userUpdated = await User.query().patchAndFetchById(id, {
    email,
    givenName,
    surname,
    username,
  })

  await userUpdated.$relatedQuery('teams')
  return userUpdated
}

const createCokoUser = async (_, { input }, ctx) => {
  const User = ctx.connectors.User.model

  const allUsers = await User.all()
  validateUser(allUsers, input)

  const query = async trx => {
    if (input.password) {
      input.passwordHash = await User.hashPassword(input.password)
      delete input.password
    }

    // const user = await ctx.connectors.User.create(props, ctx)
    const user = await User.query(trx).insert(input)

    return user
  }

  return useTransaction(query)
}

const getNcbiUserDetails = async cookie => {
  const { eMyNCBIResult } = await fetch(
    `${process.env.MY_NCBI}&WebCubbyUser=${cookie}`,
  )
    .then(res => res.text())
    .then(
      xml =>
        new Promise((resolve, reject) =>
          parseString(xml, (error, result) => {
            if (error) reject(error)
            resolve(result)
          }),
        ),
    )

  const {
    UserId,
    UserName,
    Email,
    SignInURL,
    SignOutURL,
    RegisterURL,
    HomePageURL,
  } = eMyNCBIResult

  if (
    !UserId ||
    !UserName ||
    !Email ||
    !SignInURL ||
    !SignOutURL ||
    !RegisterURL ||
    !HomePageURL
  ) {
    throw new Error('client is not logged in to myNcbi')
  }

  return {
    ncbiAccountId: UserId[0],
    username: UserName[0],
    email: Email[0],
    signInURL: SignInURL[0],
    signOutURL: SignOutURL[0],
    registerURL: RegisterURL[0],
    homePageURL: HomePageURL[0],
  }
}

const getNcbiUrls = async (_, { cookie }, ctx) => {
  const {
    signInURL,
    signOutURL,
    registerURL,
    homePageURL,
  } = await getNcbiUserDetails(cookie)

  return { signInURL, signOutURL, registerURL, homePageURL }
}

const createMyNcbiUser = async (_, { input }, ctx) => {
  const { cookie, ...userData } = input
  const User = ctx.connectors.User.model

  const { username, email, ncbiAccountId } = await getNcbiUserDetails(cookie)

  const insertValues = { username, email, ncbiAccountId, ...userData }

  const allUsers = await User.all()

  await validateUser(allUsers, insertValues)

  const query = async trx => {
    const user = await User.query(trx).insert(insertValues)

    return user
  }

  return useTransaction(query)
}

const verifyUsers = async (_, { id: users, organisationId }, ctx) => {
  const User = ctx.connectors.User.model

  await TeamMemberFactory.changeStatus(
    {
      object_id: organisationId,
      object_type: 'Organisation',
      role: 'user',
    },
    users,
    'unverified',
    'enabled',
  )

  return await User.query().whereIn('id', users)
}

const rejectUsers = async (_, { id: users, organisationId }, ctx) => {
  const User = ctx.connectors.User.model

  await TeamMemberFactory.changeStatus(
    {
      object_id: organisationId,
      object_type: 'Organisation',
      role: 'user',
    },
    users,
    'unverified',
    'rejected',
  )

  return await User.query().whereIn('id', users)
}

const changeStatusUser = async (
  _,
  { id: users, organisationId, status },
  ctx,
) => {
  const User = ctx.connectors.User.model

  const teamService = await TeamService.findByObject({
    object_id: organisationId,
    object_type: 'Organisation',
  })

  const teamMemberService = new TeamMemberService()
  teamMemberService.setUsers(users)
  teamMemberService.setTeams(teamService)

  await teamMemberService.updateAllStatuses(status ? 'enabled' : 'disabled')

  return await User.query().whereIn('id', users)
}

const checkAllOrganizationUsers = async (
  _,
  { input: { organisationId, role }, action },
  ctx,
) => {
  if (action === 'VERIFY') {
    await TeamMemberFactory.changeStatus(
      {
        object_id: organisationId,
        object_type: 'Organisation',
        role: 'user',
      },
      [],
      'unverified',
      'enabled',
    )

    return 'verify'
  }

  if (action === 'REJECT') {
    await TeamMemberFactory.changeStatus(
      {
        object_id: organisationId,
        object_type: 'Organisation',
        role: 'user',
      },
      [],
      'unverified',
      'rejected',
    )

    return 'reject'
  }

  if (action === 'ASSIGNTEAM') {
    const team = { object_id: organisationId, objectType: 'Organisation', role }
    await TeamMemberFactory.assign(team, [])
    return 'assignteam'
  }

  return true
}

module.exports = {
  Mutation: {
    changeStatusUser,
    checkAllOrganizationUsers,
    createCokoUser,
    createMyNcbiUser,
    rejectUsers,
    updateNcbiUser,
    updatePassword,
    verifyUsers,
    loginNcbiUser,
    getNcbiUrls,
  },
  Query: {
    checkUser,
  },
  User: {
    auth: clientAuth,
    teams: (parent, _, ctx) => parent.teams,
    organisations: async (parent, _, ctx) => {
      const OrganizationIds = (
        await ctx.connectors.Team.model
          .query()
          .withGraphJoined('members')
          .where({ userId: parent.id, role: 'user' })
          .andWhere(builder => {
            return builder.whereNot({ status: 'unverified' })
          })
      ).map(team => team.objectId)

      return ctx.connectors.Organisation.model
        .query()
        .whereIn('id', OrganizationIds)
    },
  },
}
