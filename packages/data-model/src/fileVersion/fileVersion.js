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
    return 'file_version'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    const { model: BookComponentModel } = require('../bookComponent')
    return {
      book: {
        join: {
          from: 'file_version.book_id',
          to: 'book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      bookComponent: {
        join: {
          from: 'file_version.book_component_id',
          to: 'book_component.id',
        },
        modelClass: BookComponentModel,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    const parentSchema = BookComponent.schema
    const schemaAdditions = {}
    const fields = [
      'abstract',
      'bookId',
      'metadata',
      'isPublished',
      'status',
      'title',
      'versionName',
    ]

    fields.forEach(prop => {
      schemaAdditions[prop] = parentSchema.properties[prop]
    })

    return {
      properties: {
        ...schemaAdditions,
        bookComponentId: {
          format: 'uuid',
          type: 'string',
        },
        files: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        isPublished: {
          type: ['boolean', false],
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
