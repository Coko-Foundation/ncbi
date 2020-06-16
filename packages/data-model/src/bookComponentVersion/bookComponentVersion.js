/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

const { model: BookComponent } = require('../bookComponent')
const merge = require('lodash/merge')

class BookComponentVersion extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponentVersion'
  }

  static get tableName() {
    return 'bookComponentVersion'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')

    return {
      book: {
        join: {
          from: 'BookComponentVersion.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    const parentSchema = BookComponent.schema

    return merge(parentSchema, {
      properties: {
        bookComponentId: {
          format: 'uuid',
          type: 'string',
        },
      },
      type: 'object',
    })
  }

  getBook() {
    return this.$relatedQuery('book')
  }
}

module.exports = BookComponentVersion
