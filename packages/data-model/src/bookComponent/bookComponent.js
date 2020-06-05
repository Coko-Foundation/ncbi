/* eslint-disable global-require */

const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')

class BookComponent extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookComponent'
  }

  static get tableName() {
    return 'bookComponent'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    // const { model: File } = require('../file')
    const { model: Division } = require('../division')

    return {
      book: {
        join: {
          from: 'BookComponent.bookId',
          to: 'Book.id',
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
    }
  }

  static get schema() {
    return {
      properties: {
        abstract: {
          type: ['string', 'null'],
        },
        bookId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        componentType: {
          type: ['string', 'null'],
        },
        divisionId: {
          format: 'uuid',
          type: ['string', 'null'],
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
        metadata: {
          default: {
            alt_title: '',
            author: [],
            book_component_id: '',
            date_created: '0000-00-00 00:00:00Z',
            date_updated: '0000-00-00 00:00:00Z',
            language: 'en',
            sub_title: '',
          },
          properties: {
            alt_title: {
              type: ['string', 'null'],
            },
            author: {
              default: [],
              items: {
                properties: {
                  affiliation: {
                    type: ['string', 'null'],
                  },
                  degrees: {
                    type: ['string', 'null'],
                  },
                  email: {
                    type: ['string', 'null'],
                  },
                  givenName: {
                    type: ['string', 'null'],
                  },
                  role: {
                    type: ['string', 'null'],
                  },
                  suffix: {
                    type: ['string', 'null'],
                  },
                  surname: {
                    type: ['string', 'null'],
                  },
                },
                type: ['object'],
              },
              type: 'array',
            },
            book_component_id: {
              type: ['string', 'null'],
            },
            date_created: {
              format: 'date-time',
              type: ['string'],
            },
            date_updated: {
              format: 'date-time',
              type: ['string'],
            },
            language: {
              type: ['string', 'en'],
            },
            sub_title: {
              type: ['string', 'null'],
            },
            type: ['object'],
          },
          type: ['object'],
        },
        status: {
          type: ['string', 'null'],
        },
        title: {
          type: ['string', 'null'],
        },
        versionName: {
          type: ['string', 'null'],
        },
      },
      required: ['bookId', 'divisionId'],
      type: 'object',
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }

  getDivision() {
    return this.$relatedQuery('division')
  }
}

module.exports = BookComponent
