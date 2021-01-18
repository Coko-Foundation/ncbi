const BaseModel = require('@pubsweet/base-model')

class Collection extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'collection'
  }

  static get tableName() {
    return 'collections'
  }

  static get schema() {
    return {
      properties: {
        books: {
          default: [],
          items: {
            format: 'uuid',
            type: 'string',
          },
          type: 'array',
        },
        metadata: {
          default: {
            pub_date: null,
            pub_loc: '',
            pub_name: '',
          },
          properties: {
            pub_date: {
              default: '',
              type: ['string', 'null'],
            },
            pub_loc: {
              type: ['string', 'null'],
            },
            pub_name: {
              type: ['string', 'null'],
            },
            type: ['object'],
          },
          type: ['object'],
        },
        settings: {
          default: {
            group_books: false,
            group_books_by: null,
            order_books_by: null,
            toc: {},
            author_manuscript: false,
            published_pdf: false,
            prepublication_draft: false,
          },
          properties: {
            group_books_by: {
              default: '',
              type: ['string', 'null'],
            },
            order_books_by: {
              type: ['string', 'null'],
            },
            group_books: {
              type: ['boolean', false],
            },
            toc: {
              default: {
                contributors: false,
                publisher: false,
                publication_date: false,
              },
              properties: {
                contributors: {
                  type: ['boolean', false],
                },
                publisher: {
                  type: ['boolean', false],
                },
                publication_date: {
                  type: ['boolean', false],
                },
              },
              type: ['object'],
            },
            author_manuscript: {
              type: ['boolean', false],
            },
            published_pdf: {
              type: ['boolean', false],
            },
            prepublication_draft: {
              type: ['boolean', false],
            },
            type: ['object'],
          },
          type: ['object'],
        },
        ownerId: {
          type: ['string', 'null'],
          format: 'uuid',
        },
        organisationId: {
          type: ['string', 'null'],
          format: 'uuid',
        },
        workflow: {
          type: ['string', 'null'],
        },
        parentId: {
          type: ['string', 'null'],
          format: 'uuid',
        },
        title: {
          type: ['string', 'null'],
        },
      },
      required: ['title'],
      type: 'object',
    }
  }
}

module.exports = Collection
