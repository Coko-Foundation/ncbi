/* eslint-disable global-require */
const BaseModel = require('@pubsweet/base-model')
// const { Team } = require('@pubsweet/models')

const { Model } = require('objection')

const useTransaction = require('../helpers/useTransaction')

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
    // const {
    //   models: [{ model: Team }],
    // } = require('@pubsweet/model-team')
    const { Team } = require('@pubsweet/models')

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

  static async create(data) {
    const { Team } = require('@pubsweet/models')
    const newOrg = await useTransaction(async trx => {
      const organisation = await Organisation.query(trx).insert(data)

      const teams = [
        {
          role: 'orgAdmin',
          name: 'Org Admin',
          objectType: 'Organisation',
          objectId: organisation.id,
        },
      ]

      await Team.query(trx).insert(teams)
      return organisation
    })

    return newOrg
  }
}

module.exports = Organisation
