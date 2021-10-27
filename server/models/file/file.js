const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { AjvValidator } = require('objection')

const CLASSES = {
  Buffer,
}

class File extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'file'
  }

  static createValidator() {
    return new AjvValidator({
      onCreateAjv: ajv => {
        ajv.addKeyword('instanceof', {
          compile: schema => data => data instanceof CLASSES[schema],
        })
      },
    })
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
        category: {
          minLength: 1,
          type: 'string',
        },
        mimeType: {
          default: 'application/octet-stream',
          type: 'string',
        },
        name: {
          minLength: 1,
          type: 'string',
        },
        oid: {
          type: ['integer', 'null'],
        },
        source: { instanceof: 'Buffer' },
      },
      required: ['name'],
      type: 'object',
    }
  }
}

module.exports = File
