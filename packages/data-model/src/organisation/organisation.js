const BaseModel = require('@pubsweet/base-model')

const { Model } = require('objection')

class Organisation extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'Organisation'
  }

  static get tableName() {
    return 'organisations'
  }

  static get schema() {
    return {
      properties: {
        email: {
          type: ['string', 'null'],
        },
        name: {
          type: ['string', 'null'],
        },
      },
      required: ['name'],
      type: 'object',
    }
  }

  static get relationMappings() {
    // eslint-disable-next-line global-require
    const { model: Book } = require('../book') // avoid require loop

    return {
      books: {
        join: {
          from: 'organisations.id',
          to: 'books.organisation_id',
        },
        modelClass: Book,
        relation: Model.HasManyRelation,
      },
    }
  }

  getBooks() {
    return this.$query().joinEager('books')
  }
}

module.exports = Organisation
