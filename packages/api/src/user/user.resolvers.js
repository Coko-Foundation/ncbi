/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const includes = require('lodash/includes')
const forEach = require('lodash/forEach')
const difference = require('lodash/difference')
const get = require('lodash/get')
const remove = require('lodash/remove')
const startsWith = require('lodash/startsWith')
const config = require('config')

const { User } = require('@pubsweet/models')

const {
  models: [{ model: Team }, { model: TeamMember }],
} = require('@pubsweet/model-team')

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

const findUser = async (_, { search, exclude }, ctx, info) => {
  const allUsers = await ctx.connectors.User.model.all()
  const searchLow = search.toLowerCase()
  const res = []

  if (searchLow.length <= 3) {
    forEach(allUsers, user => {
      if (user.admin) return
      if (
        (startsWith(get(user, 'username', '').toLowerCase(), searchLow) ||
          startsWith(get(user, 'surname', '').toLowerCase(), searchLow) ||
          startsWith(get(user, 'email', '').toLowerCase(), searchLow)) &&
        !includes(exclude, user.id)
      ) {
        res.push(user)
      }
    })
  } else if (searchLow.length > 3) {
    forEach(allUsers, user => {
      if (user.admin) return
      const fullname = `${user.givenName} ${user.surname}`
      if (
        (get(user, 'username', '')
          .toLowerCase()
          .includes(searchLow) ||
          get(user, 'surname', '')
            .toLowerCase()
            .includes(searchLow) ||
          get(user, 'email', '')
            .toLowerCase()
            .includes(searchLow) ||
          fullname.toLowerCase().includes(searchLow)) &&
        !includes(exclude, user.id)
      ) {
        res.push(user)
      }
    })
  }

  return res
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

  try {
    const u = await User.updatePassword(userId, currentPassword, newPassword)
    return u.id
  } catch (e) {
    throw new Error(e)
  }
}

const updateNcbiUser = async (_, { id, input }, ctx) => {
  const { givenName, surname, username, email, teams } = input
  if (teams) {
    const teamMember = await TeamMember.query()
      .whereIn('team_id', (teams.remove || []).concat(teams.assign || []))
      .andWhere('user_id', id)

    await TeamMember.query()
      .delete()
      .whereIn(
        'id',
        teamMember.map(teamMem => teamMem.id),
      )

    let { status } = teamMember[0]
    const { status: updatedStatus } = teams
    if (updatedStatus !== undefined) {
      status = updatedStatus ? 'enabled' : 'disabled'
    }
    await Promise.all(
      teams.assign.map(
        async teamId =>
          await TeamMember.query()
            .insert({
              status,
              teamId,
              userId: id,
            })
            .debug(),
      ),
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

const createNcbiUser = async (_, { input }, ctx) => {
  const { organisations, ...props } = input
  const allUsers = await ctx.connectors.User.model.all()

  validateUser(allUsers, props)

  if (props.password) {
    props.passwordHash = await ctx.connectors.User.model.hashPassword(
      props.password,
    )
    delete props.password
  }

  const user = await ctx.connectors.User.create(props, ctx)

  await Promise.all(
    organisations.map(async organisation => {
      const team = await Team.query().findOne({
        object_id: organisation,
        object_type: 'Organisation',
        role: 'user',
      })
      if (team) {
        await TeamMember.query().insert({
          status: 'unverified',
          teamId: team.id,
          userId: user.id,
        })
      } else {
        await Team.query().upsertGraphAndFetch(
          {
            members: [{ status: 'unverified', user: { id: user.id } }],
            name: config.authsome.teams.user.name,
            objectId: organisation,
            objectType: 'Organisation',
            role: 'user',
          },
          { relate: true, unrelate: true },
        )
      }
    }),
  )

  return user
}

const verifyUsers = async (_, { id, organisationId }, ctx) => {
  const teamUsers = await Team.query().findOne({
    object_id: organisationId,
    object_type: 'Organisation',
    role: 'user',
  })

  await TeamMember.query()
    .patch({ status: 'enabled' })
    .whereIn('user_id', id)
    .andWhere({
      status: 'unverified',
      team_id: teamUsers.id,
    })

  return await User.query().whereIn('id', id)
}

const rejectUsers = async (_, { id, organisationId }, ctx) => {
  const teamUsers = await Team.query().findOne({
    object_id: organisationId,
    object_type: 'Organisation',
    role: 'user',
  })

  await TeamMember.query()
    .delete()
    .whereIn('user_id', id)
    .andWhere({
      status: 'unverified',
      team_id: teamUsers.id,
    })

  let newIds = id
  await Promise.all(
    id.map(async userId => {
      const belongsAtLeastOneTeamMember = await TeamMember.query().findOne({
        user_id: userId,
      })

      /* delete user if doesn't belongs to other Teams */
      if (!belongsAtLeastOneTeamMember) {
        await User.query()
          .delete()
          .where({ id: userId })

        newIds = remove(newIds, userId)
      }
    }),
  )

  return (await User.query().whereIn('id', newIds)) || []
}

const changeStatusUser = async (_, { id, organisationId, status }, ctx) => {
  const teamUsers = await Team.query().where({
    object_id: organisationId,
    object_type: 'Organisation',
  })

  await TeamMember.query()
    .patch({ status: status ? 'enabled' : 'disabled' })
    .whereIn(
      'team_id',
      teamUsers.map(team => team.id),
    )
    .andWhere(builderQuery => {
      builderQuery.whereNot({ status: 'unverified' })
      builderQuery.whereIn('user_id', id)
    })

  return await User.query().whereIn('id', id)
}

const assignUsersToTeam = async (_, { id, organisationId, role }, ctx) => {
  const teamOrg = await Team.query().where({
    object_id: organisationId,
    object_type: 'Organisation',
  })

  const teamOrgIds = teamOrg.map(tm => tm.id)

  const excludeUnverifiedUserMembers = await TeamMember.query().whereIn(
    'user_id',
    id,
  )

  const excludedUnverifiedIds = excludeUnverifiedUserMembers
    .filter(tm => tm.status === 'unverified' && teamOrgIds.includes(tm.teamId))
    .map(tm => tm.userId)

  const team = teamOrg.find(tOrg => tOrg.role === role)

  const excludeTeamMembers = await TeamMember.query()
    .whereIn('user_id', id)
    .andWhere({ team_id: team.id })

  const excludedIds = excludeTeamMembers.map(teamMember => teamMember.userId)

  const insertIds = difference(
    id,
    excludedIds.concat(excludedUnverifiedIds),
  ).map(userId => ({
    status: 'enabled',
    teamId: team.id,
    userId,
  }))

  await TeamMember.query().insert(insertIds)
  return team
}

const checkAllOrganizationUsers = async (
  _,
  { input: { organisationId, role }, action },
  ctx,
) => {
  if (action === 'VERIFY') {
    const teamUsers = await Team.query().findOne({
      object_id: organisationId,
      object_type: 'Organisation',
      role: 'user',
    })

    await TeamMember.query()
      .patch({ status: 'enabled' })
      .andWhere({
        status: 'unverified',
        team_id: teamUsers.id,
      })
    return 'verify'
  } else if (action === 'REJECT') {
    const teamUsers = await Team.query().findOne({
      object_id: organisationId,
      object_type: 'Organisation',
      role: 'user',
    })

    const usersForDelete = (
      await TeamMember.query().andWhere({
        status: 'unverified',
        team_id: teamUsers.id,
      })
    ).map(teamMember => teamMember.user_id)

    await TeamMember.query()
      .delete()
      .andWhere({
        status: 'unverified',
        team_id: teamUsers.id,
      })

    let newIds = usersForDelete
    await Promise.all(
      usersForDelete.map(async userId => {
        const belongsAtLeastOneTeamMember = await TeamMember.query().findOne({
          user_id: userId,
        })

        /* delete user if doesn't belongs to other Teams */
        if (!belongsAtLeastOneTeamMember) {
          await User.query()
            .delete()
            .where({ id: userId })

          newIds = remove(newIds, userId)
        }
      }),
    )

    return 'reject'
  } else if (action === 'ASSIGNTEAM') {
    const teamOrg = await Team.query().where({
      object_id: organisationId,
      object_type: 'Organisation',
    })

    const teamOrgIds = teamOrg.map(tm => tm.id)

    const allTeamMemberUsers = await TeamMember.query().whereIn(
      'team_id',
      teamOrgIds,
    )

    const allUsers = [...new Set(allTeamMemberUsers.map(tm => tm.userId))]

    const excludedUnverifiedIds = allTeamMemberUsers
      .filter(
        tm => tm.status === 'unverified' && teamOrgIds.includes(tm.teamId),
      )
      .map(tm => tm.userId)

    const team = teamOrg.find(tOrg => tOrg.role === role)

    const excludeTeamMembers = await TeamMember.query()
      // .whereIn('user_id', id)
      .andWhere({ team_id: team.id })

    const excludedIds = excludeTeamMembers.map(teamMember => teamMember.userId)

    const insertIds = difference(
      allUsers,
      excludedIds.concat(excludedUnverifiedIds),
    ).map(userId => ({
      status: 'enabled',
      teamId: team.id,
      userId,
    }))

    await TeamMember.query().insert(insertIds)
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
    findUser,
    rejectUsers,
    updateNcbiUser,
    updatePassword,
    verifyUsers,
  },
  Query: {
    checkUser,
  },
}
