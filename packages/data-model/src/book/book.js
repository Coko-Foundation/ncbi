const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class Book extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'book'
  }

  static get tableName() {
    return 'books'
  }

  static get relationMappings() {
    // eslint-disable-next-line global-require
    const { model: Organisation } = require('../organisation')

    return {
      organisation: {
        join: {
          from: 'books.organisation_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    return {
      properties: {
        divisions: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        metadata: {
          default: {},
          type: ['object'],
        },
        organisationId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        status: {
          type: ['string', 'null'],
        },
        title: {
          type: ['string', 'null'],
        },
      },
      required: ['organisationId', 'title'],
      type: 'object',
    }
  }

  getOrganisation() {
    return this.$query().joinEager('organisation')
  }
}

module.exports = Book
