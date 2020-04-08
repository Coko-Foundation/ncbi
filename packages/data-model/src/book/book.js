/* eslint-disable global-require */
const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class Book extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'book'
  }

  static get tableName() {
    return 'books'
  }

  static get relationMappings() {
    const { model: Organisation } = require('../organisation')
    const { model: Division } = require('../division')

    return {
      divisions: {
        join: {
          from: 'books.id',
          to: 'divisions.book_id',
        },
        modelClass: Division,
        relation: Model.HasManyRelation,
      },
      organisation: {
        join: {
          from: 'books.organisation_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    return {
      properties: {
        collections: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        divisions: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        edition: {
          type: ['string', 'null'],
        },
        fileId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        metadata: {
          default: {},
          type: ['object'],
        },
        organisationId: {
          format: 'uuid',
          type: ['string'],
        },
        parentBookId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        settings: {
          default: {
            chapterIndependently: false,
            completeBook: false,
            eachChapter: false,
            multiplePublishedVersions: false,
            publishPdfDownload: false,
          },
          properties: {
            chapterIndependently: {
              type: ['boolean', false],
            },
            completeBook: {
              type: ['boolean', false],
            },
            eachChapter: {
              type: ['boolean', false],
            },
            multiplePublishedVersions: {
              type: ['boolean', false],
            },
            publishPdfDownload: {
              type: ['boolean', false],
            },
            type: ['object'],
          },
        },
        status: {
          enum: ['progress', 'approved', 'archived'],
          type: ['string', 'progress'],
        },
        title: {
          type: ['string', 'null'],
        },
        workflow: {
          type: ['string', 'null'],
        },
      },
      required: ['organisationId', 'title'],
      type: 'object',
    }
  }

  getOrganisation() {
    return this.$query().joinEager('organisation')
  }
}

module.exports = Book
