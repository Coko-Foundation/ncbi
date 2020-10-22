const {
  models: [{ model: User }],
} = require('@pubsweet/model-user')

const { ValidationError } = require('@pubsweet/errors')

class NcbiUser extends User {
  static get virtualAttributes() {
    return ['status', 'verified']
  }

  static get schema() {
    return {
      properties: {
        givenName: {
          type: 'string',
        },
        surname: {
          type: 'string',
        },
      },
      type: 'object',
    }
  }

  static async findById(id) {
    return this.find(id)
  }

  static async updatePassword(userId, currentPassword, newPassword) {
    const user = await User.query().findById(userId)
    const isCurrentPasswordValid = await user.validPassword(currentPassword)

    if (!isCurrentPasswordValid) {
      throw new ValidationError(
        'Update password: Current password is not valid',
      )
    }

    if (await user.validPassword(newPassword)) {
      throw new ValidationError(
        'Update password: New password must be different from current password',
      )
    }

    const passwordHash = await User.hashPassword(newPassword)

    return user.$query().patchAndFetch({
      passwordHash,
    })
  }
}

module.exports = NcbiUser
