/* eslint-disable import/no-unresolved */
/* eslint-disable no-return-await */
/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const uuid = require('uuid')

const {
  arrayOfIdsDefaultEmpty,
  id,
  idNullable,
  integerNullable,
  string,
  stringNullableDefaultEmpty,
  stringNullable,
} = require('../_helpers/types')

const StatusService = require('../../services/statusService/statusService')

class BookComponent extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponent'
  }

  static get tableName() {
    return 'book_component'
  }

  $beforeInsert() {
    super.$beforeInsert()
    this.bookComponentVersionId = this.bookComponentVersionId || uuid.v4()
  }

  static async beforeInsert({ transaction, inputItems }) {
    super.beforeInsert()
    const [item] = inputItems

    if (item && item.status) {
      item.status = await StatusService.updateEntity(item, item, transaction)
    }
  }

  static async beforeUpdate({ transaction, inputItems, asFindQuery, context }) {
    super.beforeUpdate()

    const [item] = inputItems

    if (
      (item.status && context.ignoreUpdate === undefined) ||
      context.ignoreUpdate === false
    ) {
      const [entity] = await asFindQuery()

      if (item.status !== entity.status) {
        item.status = await StatusService.updateEntity(
          entity,
          item,
          transaction,
        )
      }
    }

    // if (item.metadata) {
    //   const [current] = await asFindQuery()

    //   item.metadata = {
    //     ...current.metadata,
    //     ...item.metadata,
    //   }
    // }
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    const { model: bookComponentFileModel } = require('../bookComponentFile')
    const { model: FileModel } = require('../file')
    const { model: Division } = require('../division')
    const { model: User } = require('../user')

    return {
      book: {
        join: {
          from: 'book_component.book_id',
          to: 'book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      division: {
        join: {
          from: 'BookComponent.divisionId',
          to: 'Division.id',
        },
        modelClass: Division,
        relation: Model.BelongsToOneRelation,
      },
      files: {
        join: {
          from: 'book_component.id',
          to: 'book_component_files.book_component_id',
        },
        modelClass: bookComponentFileModel,
        relation: BaseModel.HasManyRelation,
      },
      owner: {
        join: {
          from: 'book_component.owner_id',
          to: 'users.id',
        },
        modelClass: User,
        relation: Model.HasOneRelation,
      },
      bookComponentFiles: {
        join: {
          from: 'book_component.id',
          through: {
            from: 'book_component_files.book_component_id',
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
    return {
      type: 'object',
      required: ['bookId'],
      properties: {
        abstract: stringNullable,
        alias: integerNullable,
        bookComponents: arrayOfIdsDefaultEmpty,
        bookComponentVersionId: idNullable,
        bookId: idNullable,
        componentType: stringNullable,
        divisionId: stringNullable,
        metadata: {
          type: 'object',
          additionalProperties: false,
          default: {
            abstractId: null,
            abstractTitle: null,
            alt_title: '',
            author: [],
            collaborativeAuthors: [],
            book_component_id: '',
            chapter_number: null,
            date_created: null,
            date_updated: null,
            date_revised: null,
            date_publication: null,
            date_publication_format: null,
            doi: null,
            editor: [],
            fileId: null,
            filename: '',
            grants: [],
            language: 'en',
            section_details: [],
            section_titles: [],
            sub_title: '',
            url: null,
          },
          properties: {
            abstractId: stringNullable,
            abstractTitle: stringNullable,
            alt_title: stringNullable,
            author: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                properties: {
                  affiliation: stringNullable,
                  degrees: stringNullable,
                  email: stringNullable,
                  givenName: stringNullable,
                  role: stringNullable,
                  suffix: stringNullable,
                  surname: stringNullable,
                },
              },
            },
            collaborativeAuthors: {
              default: [],
              type: 'array',
            },
            book_component_id: stringNullable,
            chapter_number: stringNullable,
            date_created: stringNullableDefaultEmpty,
            date_publication: stringNullableDefaultEmpty,
            date_publication_format: stringNullableDefaultEmpty,
            date_revised: stringNullableDefaultEmpty,
            date_updated: stringNullableDefaultEmpty,
            doi: stringNullable,
            editor: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                properties: {
                  affiliation: stringNullable,
                  degrees: stringNullable,
                  email: stringNullable,
                  givenName: stringNullable,
                  role: stringNullable,
                  suffix: stringNullable,
                  surname: stringNullable,
                },
              },
            },
            fileId: idNullable,
            filename: stringNullableDefaultEmpty,
            grants: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
                required: [
                  'id',
                  'country',
                  'institution_acronym',
                  'institution_code',
                  'institution_name',
                  'number',
                ],
                properties: {
                  id,
                  country: string,
                  institution_acronym: string,
                  institution_code: string,
                  institution_name: string,
                  number: string,
                },
              },
            },
            language: {
              default: 'en',
              ...stringNullable,
            },
            section_details: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'title'],
                properties: {
                  id: string,
                  label: stringNullable,
                  title: string,
                },
              },
            },
            section_titles: {
              type: 'array',
              default: [],
              items: string,
            },
            sub_title: stringNullable,
            url: stringNullable,
          },
        },
        ownerId: stringNullable,
        parentId: stringNullable,
        publishedDate: stringNullable,
        status: {
          type: 'string',
          default: 'new-upload',
          enum: [
            'submission-errors',
            'new-upload',
            'converting',
            'tagging',
            'failed',
            'conversion-errors',
            'loading-preview',
            'loading-errors',
            'preview',
            'in-review',
            'approve',
            'unpublished',
            'published',
            'publishing',
            'publish-failed',
            'error', // TODO deprecated after changing the errors
            'new-version',
          ],
        },
        title: stringNullable,
        versionName: {
          type: 'string',
          default: '1',
        },
      },
    }
  }

  getBook() {
    return this.$query().joinEager('book')
  }

  getDivision() {
    return this.$query().joinEager('division')
  }

  static async publishedVersions(bookComponent, trx) {
    const parentId = bookComponent.parentId
      ? bookComponent.parentId
      : bookComponent.id

    const bookComponentModel = await BookComponent.query(trx)
      .where({
        parentId,
      })
      .orWhere({
        id: parentId,
        parentId: null,
      })
      .orderByRaw('book_component.version_name::int asc')

    return bookComponentModel
  }

  static async hasPublishedVersions(bookComponent, trx) {
    const { model: BookComponentFile } = require('../bookComponentFile')

    const BookComponentVersions = await BookComponent.publishedVersions(
      bookComponent,
      trx,
    )

    // eslint-disable-next-line no-return-await
    return await BookComponentFile.query(trx)
      .whereIn(
        'bookComponentId',
        BookComponentVersions.map(bc => bc.id),
      )
      .andWhere(query => {
        query.where({ status: 'published' })
      })
  }

  static getFiles() {
    return BookComponent.relatedQuery('bookComponentFiles').select([
      'files.id',
      'files.created',
      'files.updated',
      'files.mimeType',
      'files.name',
      'files.category',
      'book_component_files.copied',
      'book_component_files.tag',
      'book_component_files.version_name',
      'book_component_files.id as bcfId',
      'book_component_files.parentId',
      'book_component_files.status',
      'book_component_files.ownerId',
    ])
  }

  static typesPerDivision() {
    return {
      backMatter: ['appendix', 'glossary', 'ref-list'],
      body: ['chapter', 'section', 'part'],
      frontMatter: ['dedication', 'foreword', 'front-matter-part', 'preface'],
    }
  }

  async addFile(file, category, status = null, transaction = null) {
    const { model: BookComponentFile } = require('../bookComponentFile')

    const bookComponentQuery = BookComponentFile.query(transaction)
      .alias('bookComponentFile')
      .joinEager('file')
      .where({
        bookComponentId: this.id,
        'bookComponentFile.category': category,
      })

    if (category === 'source') {
      bookComponentQuery.andWhere(builder => {
        builder.where('name', 'like', `${file.name.replace(/\.[^/.]+$/, '')}.%`)
      })
    } else {
      bookComponentQuery.andWhere(builder => {
        builder.where({ name: file.name })
      })
    }

    const bookComponentFileExists = await bookComponentQuery

    let parentId = uuid.v4()
    let versionName = '1'
    let maxElement = { tag: null }

    if (bookComponentFileExists.length > 0) {
      parentId = bookComponentFileExists[0].parentId
      versionName = (bookComponentFileExists.length + 1).toString()

      maxElement = bookComponentFileExists.reduce(
        (prev, current) =>
          Number(prev.versionName) > Number(current.versionName)
            ? prev
            : current,
        1,
      )
    }

    return await BookComponent.relatedQuery('files', transaction)
      .for(this)
      .insert({
        bookComponentVersionId: null,
        category,
        fileId: file.id,
        status,
        parentId,
        ownerId: file.ownerId,
        versionName,
        tag: file.tag || maxElement.tag,
      })
      .returning('*')
  }

  static async latestComponentFiles(entity, category = null, trx) {
    const BookComponentFile = require('../bookComponentFile/bookComponentFile')

    const search = {
      bookComponentId: entity.id,
    }

    if (category) {
      search['book_component_files.category'] = category
    }

    // eslint-disable-next-line no-return-await
    return await BookComponentFile.query(trx)
      .select(['*'])
      .distinctOn('book_component_files.parent_id')
      .joinEager('file')
      .where(search)
      .orderByRaw(
        '"book_component_files"."parent_id" , "book_component_files"."created" desc',
      )
  }

  async hasPublishedChildren() {
    let published = []

    const children = await BookComponent.query().whereIn(
      'id',
      this.bookComponents,
    )

    const filtered = children.filter(child => child.componentType === 'part')

    const filterPublished = children.filter(
      child =>
        child.componentType !== 'part' &&
        child.componentType !== 'toc' &&
        child.status === 'published',
    )

    if (filterPublished.length > 0) {
      published = published.concat(filterPublished)
    }

    published = published.concat(
      await Promise.all(
        filtered.map(async bc => await bc.hasPublishedChildren()),
      ),
    )

    return published.length > 0 ? published.filter(pub => pub !== null) : null
  }

  async createTeams(trx) {
    const {
      models: [{ model: Team }],
    } = require('@pubsweet/model-team')

    const teams = [
      {
        role: 'author',
        name: 'Author',
        objectType: this.type,
        objectId: this.id,
      },
      {
        role: 'previewer',
        name: 'Previewer',
        objectType: this.type,
        objectId: this.id,
      },
      {
        role: 'editor',
        name: 'Editor',
        objectType: this.type,
        objectId: this.id,
      },
    ]

    // eslint-disable-next-line no-return-await
    return await Team.query(trx).insert(teams).returning('*')
  }
}

module.exports = BookComponent
