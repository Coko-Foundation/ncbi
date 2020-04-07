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
    // eslint-disable-next-line global-require
    const { model: Organisation } = require('../organisation')

    return {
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
            multiplePublishedVersions: false,
            publishPdfDownload: {
              completeBook: false,
              eachChapter: false,
            },
          },
          properties: {
            chapterIndependently: {
              type: ['boolean', false],
            },
            multiplePublishedVersions: {
              type: ['boolean', false],
            },
            publishPdfDownload: {
              default: {
                completeBook: false,
                eachChapter: false,
              },
              properties: {
                completeBook: {
                  type: ['boolean', false],
                },
                eachChapter: {
                  type: ['boolean', false],
                },
              },
              type: ['object'],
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
