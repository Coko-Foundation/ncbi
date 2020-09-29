/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { model: BookComponent } = require('../bookComponent')

class BookComponentVersion extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponentVersion'
  }

  static get tableName() {
    return 'book_component_version'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    const { model: BookComponentModel } = require('../bookComponent')
    const { model: bookComponentFileModel } = require('../bookComponentFile')
    const { model: FileModel } = require('../file')
    return {
      book: {
        join: {
          from: 'book_component_version.book_id',
          to: 'book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      bookComponent: {
        join: {
          from: 'book_component_version.book_component_id',
          to: 'book_component.book_component_version_id',
        },
        modelClass: BookComponentModel,
        relation: Model.BelongsToOneRelation,
      },
      files: {
        join: {
          from: 'book_component_version.id',
          to: 'book_component_files.book_component_version_id',
        },
        modelClass: bookComponentFileModel,
        relation: BaseModel.HasManyRelation,
      },
      fileVersions: {
        join: {
          from: 'book_component_version.id',
          through: {
            from: 'book_component_files.book_component_version_id',
            modelClass: bookComponentFileModel,
            to: 'book_component_files.file_id',
          },
          to: 'files.id',
        },
        modelClass: FileModel,
        relation: BaseModel.ManyToManyRelation,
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
      'jobId',
      'publishedDate',
      'isReplacement',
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
      },
      type: 'object',
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }

  getFiles() {
    return this.$relatedQuery('fileVersions').select([
      'files.id',
      'files.created',
      'files.updated',
      'files.fileSize',
      'files.mimeType',
      'files.name',
      'files.category',
    ])
  }
}

module.exports = BookComponentVersion
