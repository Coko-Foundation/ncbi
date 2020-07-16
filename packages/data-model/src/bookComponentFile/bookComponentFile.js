const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class BookComponentFile extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponentFiles'
  }

  static get tableName() {
    return 'book_component_files'
  }

  static get relationMappings() {
    // eslint-disable-next-line global-require
    const { model: Book } = require('../book')

    return {
      book: {
        join: {
          from: 'File.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    return {
      properties: {
        bookComponentId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        bookComponentVersionId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        category: {
          minLength: 1,
          type: 'string',
        },
        fileId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: ['fileId'],
      type: 'object',
    }
  }
}

module.exports = BookComponentFile
