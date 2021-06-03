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
    const { model: File } = require('../file')

    return {
      file: {
        join: {
          from: 'book_component_files.fileId',
          to: 'files.id',
        },
        modelClass: File,
        relation: Model.HasOneRelation,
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
        parentId: {
          type: ['string', 'null'],
        },
        versionName: {
          default: '1',
          type: ['string', 'null'],
        },
        ownerId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: ['fileId'],
      type: 'object',
    }
  }

  getFile() {
    return this.$query()
      .joinEager('file')
      .select([
        'files.id',
        'files.created',
        'files.updated',
        'files.fileSize',
        'files.mimeType',
        'files.name',
        'files.category',
        'book_component_files.version_name',
        'book_component_files.id as bcfId',
        'book_component_files.parentId',
      ])
  }

  static async getLatestVersionPerCategory(
    bookComponentId,
    category = ['image', 'supplement', 'source', 'converted', 'support', 'pdf'],
  ) {
    return BookComponentFile.query()
      .distinctOn('parentId')
      .joinEager('file')
      .where(builder =>
        builder.whereIn('book_component_files.category', category),
      )
      .andWhere(builder => builder.where({ bookComponentId }))
      .orderByRaw('parent_id, version_name::int  desc')
      .debug()
  }
}

module.exports = BookComponentFile
