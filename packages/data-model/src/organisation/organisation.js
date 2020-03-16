/* eslint-disable global-require */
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
        agreement: {
          type: ['boolean', false],
        },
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
    const { model: Book } = require('../book') // avoid require loop
    const {
      models: [{ model: Team }],
    } = require('@pubsweet/model-team')

    return {
      books: {
        join: {
          from: 'organisations.id',
          to: 'books.organisation_id',
        },
        modelClass: Book,
        relation: Model.HasManyRelation,
      },
      teams: {
        filter(builder) {
          builder.where('objectType', 'Organisation')
        },
        join: {
          from: 'organisations.id',
          to: 'teams.object_id',
        },
        modelClass: Team,
        relation: Model.HasManyRelation,
      },
    }
  }

  getBooks() {
    return this.$query().joinEager('books')
  }

  getTeams() {
    return this.$query().joinEager('teams')
  }
}

module.exports = Organisation
