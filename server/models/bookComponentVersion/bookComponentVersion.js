/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const uuid = require('uuid')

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

    const {
      models: [{ model: User }],
    } = require('@pubsweet/model-user')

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
      owner: {
        join: {
          from: 'book_component_version.owner_id',
          to: 'users.id',
        },
        modelClass: User,
        relation: Model.HasOneRelation,
      },
      bookComponentFiles: {
        join: {
          from: 'book_component_version.id',
          through: {
            from: 'book_component_files.book_component_version_id',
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
      'ownerId',
      'publishedDate',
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

  getFiles({ addSource = null }) {
    const fields = [
      'files.id',
      'files.created',
      'files.updated',
      'files.fileSize',
      'files.mimeType',
      'files.name',
      'files.category',
      'book_component_files.version_name',
      'book_component_files.status',
      'book_component_files.id as bcfId',
      'book_component_files.parentId',
      'book_component_files.ownerId',
    ]

    if (addSource) {
      fields.push('files.source')
    }

    return this.$relatedQuery('fileVersions').select(fields)
  }

  async addFile(file, category, status = null) {
    const { model: BookComponentFile } = require('../bookComponentFile')

    const bookComponentFileExists = await BookComponentFile.query()
      .alias('bookComponentFile')
      .joinEager('file')
      .where({
        versionName: (parseInt(this.versionName, 10) - 1).toString(),
        name: file.name,
        'bookComponentFile.category': category,
      })

    let parentId = uuid.v4()
    let versionName = '1'

    if (bookComponentFileExists.length > 0) {
      parentId = bookComponentFileExists[0].parentId
      versionName = (bookComponentFileExists.length + 1).toString()
    }

    const bookComponentFile = await BookComponentVersion.relatedQuery('files')
      .for(this)
      .insert({
        bookComponentId: null,
        category,
        fileId: file.id,
        status,
        parentId,
        ownerId: file.ownerId,
        versionName,
      })

    return bookComponentFile
  }
}

module.exports = BookComponentVersion
