/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const forEach = require('lodash/forEach')

const { Team, TeamMember } = require('@pubsweet/models')
const useTransaction = require('../../../models/helpers/useTransaction')

const {
  TeamMemberFactory,
  TeamService,
  TeamMemberService,
} = require('../../../services')

const clientAuth = (parent, __, ctx) => {
  const user = parent

  return {
    isSysAdmin: user.admin,
    sysAdminFor: [],
    orgAdminFor: [],
  }
}

const validateUser = async (
  allUsers,
  { username, givenName, surname, email },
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

const updateNcbiUser = async (_, { id, input }, ctx) => {
  const User = ctx.connectors.User.model
  const { givenName, surname, username, email, teams } = input
  if (teams) {
    const teamMember = await TeamMember.query()
      .whereIn('team_id', (teams.remove || []).concat(teams.assign || []))
      .andWhere('user_id', id)

    if (teamMember.length > 0) {
      await TeamMember.query()
        .delete()
        .whereIn(
          'id',
          teamMember.map(teamMem => teamMem.id),
        )

      let { status } = teamMember[0]
      const { status: updatedStatus } = teams
      if (updatedStatus !== undefined) {
        status = updatedStatus
      }
      await Promise.all(
        teams.assign.map(
          async teamId =>
            await TeamMember.query().insert({
              status,
              teamId,
              userId: id,
            }),
        ),
      )
    }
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

const createNcbiUser = async (_, { input }, ctx) => {
  // userdata = givenName, surname, username, password, email
  const { organisations, ...userData } = input
  const User = ctx.connectors.User.model

  if (!organisations || organisations.length === 0) {
    throw new Error('User resolver: Create user: No organizations chosen')
  }

  const allUsers = await User.all()
  validateUser(allUsers, userData)

  const query = async trx => {
    if (userData.password) {
      userData.passwordHash = await User.hashPassword(userData.password)
      delete userData.password
    }

    // const user = await ctx.connectors.User.create(props, ctx)
    const user = await User.query(trx).insert(userData)

    await Promise.all(
      organisations.map(async organisation => {
        const orgUserTeam = await Team.query(trx).findOne({
          object_id: organisation,
          object_type: 'Organisation',
          role: 'user',
        })

        if (!orgUserTeam) {
          throw new Error('User resolver: Create user: No org user team found')
        }

        await TeamMember.query(trx).insert({
          status: 'unverified',
          teamId: orgUserTeam.id,
          userId: user.id,
        })
      }),
    )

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

// const rejectUsers = async (_, { id: users, organisationId }, ctx) => {
//   const usersForDeletion = await TeamMemberFactory.rejectUsers(
//     organisationId,
//     users,
//   )

//   return (
//     (await User.query().whereIn(
//       'id',
//       users.filter(x => !usersForDeletion.includes(x)),
//     )) || []
//   )
// }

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

const assignUsersToTeam = async (
  _,
  { id: users, organisationId, role },
  ctx,
) => {
  const team = { object_id: organisationId, objectType: 'Organisation', role }
  const createdTeamMembers = await TeamMemberFactory.assign(team, users)
  return createdTeamMembers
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
  } else if (action === 'REJECT') {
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
  } else if (action === 'ASSIGNTEAM') {
    const team = { object_id: organisationId, objectType: 'Organisation', role }
    await TeamMemberFactory.assign(team, [])
    return 'assignteam'
  }
  return true
}

module.exports = {
  Mutation: {
    assignUsersToTeam,
    changeStatusUser,
    checkAllOrganizationUsers,
    createNcbiUser,
    rejectUsers,
    updateNcbiUser,
    updatePassword,
    verifyUsers,
  },
  Query: {
    checkUser,
  },
  User: {
    auth: clientAuth,
    teams: (parent, _, ctx) => parent.teams,
  },
}
