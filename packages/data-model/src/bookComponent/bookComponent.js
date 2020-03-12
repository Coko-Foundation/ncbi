/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class BookComponent extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponent'
  }

  static get tableName() {
    return 'bookComponent'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    const { model: File } = require('../file')
    const { model: Division } = require('../division')

    return {
      book: {
        join: {
          from: 'BookComponent.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      division: {
        join: {
          from: 'BookComponent.divisionId',
          to: 'Division.id',
        },
        modelClass: Division,
        relation: Model.BelongsToOneRelation,
      },
      files: {
        join: {
          from: 'BookCollection.id',
          to: 'Book.collectionId',
        },
        modelClass: File,
        relation: Model.HasManyRelation,
      },
    }
  }

  static get schema() {
    return {
      properties: {
        bookId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        divisionId: {
          format: 'uuid',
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
      },
      required: ['bookId', 'divisionId'],
      type: 'object',
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }

  getDivision() {
    return this.$relatedQuery('division')
  }
}

module.exports = BookComponent
