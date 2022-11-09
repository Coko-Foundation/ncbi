/* eslint-disable global-require */
const BaseModel = require('@pubsweet/base-model')

const { Model } = require('objection')

class OrganizationsBooks extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'Organization'
  }

  static get tableName() {
    return 'organizations_books'
  }

  static get schema() {
    return {
      properties: {
        organizationType: {
          type: ['string', 'null'],
        },
        organizationId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        bookId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        required: ['bookId', 'organizationId'],
      },
      type: 'object',
    }
  }

  static get relationMappings() {
    const Book = require('../book/book')
    const Organisation = require('../organisation/organisation')

    return {
      book: {
        join: {
          from: 'organizations_books.book_id',
          to: 'books.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      organization: {
        join: {
          from: 'organizations_books.organization_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
    }
  }
}

module.exports = OrganizationsBooks
