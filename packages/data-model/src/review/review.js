/* eslint-disable global-require */
const BaseModel = require('@pubsweet/base-model')

class Review extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'review'
  }

  static get tableName() {
    return 'reviews'
  }

  static get schema() {
    return {
      properties: {
        bookComponentVersionId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        messageId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        status: {
          enum: ['reviewRequest', 'requestChanges', 'approved'],
          type: ['string', 'reviewRequest'],
        },
        userId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: ['book_component_version_id', 'message_id', 'user_id'],
      type: 'object',
    }
  }
}

module.exports = Review
