const BaseModel = require('@pubsweet/base-model')

class Errors extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'ncbiNotificationMessage'
  }

  static get tableName() {
    return 'errors'
  }

  static get schema() {
    return {
      properties: {
        assignee: {
          type: ['string', 'null'],
        },
        bookComponentId: {
          format: 'uuid',
          type: ['string'],
        },
        bookComponentVersionId: {
          format: 'uuid',
          type: ['string'],
        },
        message: {
          type: ['string', 'null'],
        },
        notice_type_name: {
          type: ['string', 'null'],
        },
        severity: {
          type: ['string', 'null'],
        },
        error_type: {
          type: ['string', 'null'],
        },
      },
      type: 'object',
    }
  }
}

module.exports = Errors
