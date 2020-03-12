const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class File extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'file'
  }

  static get tableName() {
    return 'files'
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
        mimetype: {
          default: 'application/octet-stream',
          pattern:
            '^(application|audio|font|image|model|multipart|text|video)/[a-z0-9]+([-+.][a-z0-9]+)*$',
          type: 'string',
        },
        name: {
          minLength: 1,
          type: 'string',
        },
        path: {
          minLength: 1,
          type: 'string',
        },
        size: {
          exclusiveMinimum: 0,
          type: 'integer',
        },
      },
      required: ['name'],
      type: 'object',
    }
  }
}

module.exports = File
