const {
  models: [, { model: TeamMember }],
} = require('@pubsweet/model-team')

class NcbiTeamMember extends TeamMember {
  static get modifiers() {
    return {
      onlyEnabledUsers(builder) {
        builder.where('status', 'enabled')
      },
    }
  }
}

module.exports = NcbiTeamMember
