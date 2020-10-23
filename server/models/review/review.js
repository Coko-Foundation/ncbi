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
        decision: {
          enum: [null, 'requestChanges', 'approve'],
          type: ['string', 'null'],
        },
        fileVersionId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        messageId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        userId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: [
        'bookComponentVersionId',
        'fileVersionId',
        'messageId',
        'userId',
      ],
      type: 'object',
    }
  }
}

module.exports = Review
