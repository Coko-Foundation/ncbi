const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { model: Book } = require('../book')

class Division extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'division'
  }

  static get tableName() {
    return 'divisions'
  }

  static get schema() {
    return {
      properties: {
        bookComponents: {
          default: [],
          items: {
            format: 'uuid',
            type: 'string',
          },
          type: 'array',
        },
        bookId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        label: {
          minLength: 1,
          type: 'string',
        },
      },
      required: ['bookId', 'label'],
      type: 'object',
    }
  }

  static get relationMappings() {
    return {
      book: {
        join: {
          from: 'Division.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }

  static get DivisionConfig() {
    return ['frontMatter', 'body', 'backMatter']
  }
}

module.exports = Division
