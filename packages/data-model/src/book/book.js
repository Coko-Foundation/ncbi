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
        collections: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        divisions: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        edition: {
          type: ['string', 'null'],
        },
        fileId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        metadata: {
          default: {},
          type: ['object'],
        },
        organisationId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        parent_book_id: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        settings: {
          default: {},
          type: ['object'],
        },
        status: {
          type: ['string', 'null'],
        },
        title: {
          type: ['string', 'null'],
        },
        workflow: {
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
