/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const includes = require('lodash/includes')
const forEach = require('lodash/forEach')
const get = require('lodash/get')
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

const updateUser = async (_, { id, input }, ctx, info) => {
  if (input.password) {
    input.passwordHash = await ctx.connectors.User.model.hashPassword(
      input.password,
    )
    delete input.password
  }

  return ctx.connectors.User.update(id, input, ctx)
}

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

// NO AUTH
const updatePersonalInformation = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { givenName, surname } = input

  const personalInfo = await User.query().patchAndFetchById(userId, {
    givenName,
    surname,
  })
  return personalInfo
}

// NO AUTH
const updateUsername = async (_, { input }, ctx) => {
  const userId = ctx.user
  const { username } = input
  return await User.query().patchAndFetchById(userId, { username })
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
    delete props.confirmpassword
  }

  const user = await ctx.connectors.User.create(props, ctx)

  await Promise.all(
    organisations.map(
      async organisation =>
        await Team.query().upsertGraphAndFetch(
          {
            members: [{ status: 'unverified', user: { id: user.id } }],
            name: config.authsome.teams.user.name,
            objectId: organisation,
            objectType: 'Organisation',
            role: 'user',
          },
          { relate: true, unrelate: true },
        ),
    ),
  )

  return user
}

const verifyUser = status => async (_, { input }, ctx) => {
  const { id, organisationId } = input

  const teamUser = await Team.query().findOne({
    object_id: organisationId,
    object_type: 'Organisation',
    role: 'user',
  })

  const teamMember = await TeamMember.query().findOne({
    team_id: teamUser.id,
    user_id: id,
  })

  await teamMember.$query().patchAndFetch({
    status,
  })

  return await User.query().findOne({ id })
}

const changeStatusUser = async (_, { id, organisationId, status }, ctx) =>
  await verifyUser(status)(_, { id, organisationId }, ctx)

module.exports = {
  Mutation: {
    changeStatusUser,
    createNcbiUser,
    findUser,
    updatePassword,
    updatePersonalInformation,
    updateUser,
    updateUsername,
    verifyUser: verifyUser('verified'),
  },
}
