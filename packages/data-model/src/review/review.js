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
          enum: ['requestReview', 'requestChanges', 'approved'],
          type: ['string', 'requestReview'],
        },
        userId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: ['bookComponentVersionId', 'messageId', 'userId'],
      type: 'object',
    }
  }
}

module.exports = Review
