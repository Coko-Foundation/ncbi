const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class UnregisteredUser extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'unregisteredUser'
  }

  static get tableName() {
    return 'unregistered_users'
  }

  setOwners() {
    // FIXME: this is overriden to be a no-op, because setOwners() is called by
    // the API on create for all entity types and setting `owners` on a User is
    // not allowed. This should instead be solved by having separate code paths
    // in the API for different entity types.
  }

  static get schema() {
    return {
      properties: {
        metadata: {
          default: {},
          type: ['object'],
        },
        organisations: {
          default: [],
          type: ['array'],
        },
      },
      required: ['organisations', 'metadata'],
      type: 'object',
    }
  }
}

module.exports = UnregisteredUser
