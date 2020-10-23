const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')

class NcbiTeamMember extends TeamMember {
  static get modifiers() {
    return {
      allButRejectedUsers(builder) {
        builder.whereNot('status', 'rejected')
      },
      onlyEnabledUsers(builder) {
        builder.where('status', 'enabled')
      },
    }
  }
}

module.exports = NcbiTeamMember
