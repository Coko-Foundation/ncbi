/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { model: BookComponent } = require('../bookComponent')

class FileVersion extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'fileVersion'
  }

  static get tableName() {
    return 'fileVersion'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')

    return {
      book: {
        join: {
          from: 'fileVersion.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    const parentSchema = BookComponent.schema
    const schema = [
      'abstract',
      'files',
      'bookId',
      'Metadata',
      'isPublished',
      'status',
      'title',
      'versionName',
    ].map(prop => parentSchema.properties[prop])

    return {
      properties: {
        ...schema,
        bookComponentId: {
          format: 'uuid',
          type: 'string',
        },
      },
      type: 'object',
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }
}

module.exports = FileVersion
