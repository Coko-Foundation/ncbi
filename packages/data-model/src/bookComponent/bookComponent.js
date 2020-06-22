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
          default: 'chapter',
          type: ['string', 'chapter'],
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
            date_created: null,
            date_updated: null,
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
              default: '',
              type: ['string', 'null'],
            },
            date_updated: {
              default: '',
              type: ['string', 'null'],
            },
            language: {
              default: 'en',
              type: ['string', 'en'],
            },
            sub_title: {
              type: ['string', 'null'],
            },
            type: ['object'],
          },
          type: ['object'],
        },
        parentId: {
          type: ['string', 'null'],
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
      required: ['bookId'],
      type: 'object',
    }
  }

  getBook() {
    return this.$relatedQuery('book')
  }

  getDivision() {
    return this.$relatedQuery('division')
  }

  static typesPerDivision() {
    return {
      backMatter: ['appendix', 'glossary', 'ref-list'],
      body: ['chapter', 'section'],
      frontMatter: ['dedication', 'foreword', 'front-matter-part', 'preface'],
    }
  }
}

module.exports = BookComponent
