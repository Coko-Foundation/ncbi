const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { model: Organisation } = require('../organisation')
const { model: File } = require('../file')

class Collection extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'collection'
  }

  static get tableName() {
    return 'collections'
  }

  static get relationMappings() {
    return {
      organisation: {
        join: {
          from: 'collections.organisation_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
      bookCover: {
        join: {
          from: 'collections.file_cover',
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
            author: [],
            editor: [],
            pub_date: null,
            pub_loc: '',
            pub_name: '',
            copyrightStatement: '',
            copyrightYear: '',
            copyrightHolder: '',
            openAccess: null,
            licenceType: '',
            otherLicenceType: '',
            licenceStatement: '',
            nlmId: '',
          },
          properties: {
            author: {
              default: [],
              items: {
                properties: {
                  givenName: {
                    type: ['string', 'null'],
                  },
                },
                type: ['object'],
              },
              type: 'array',
            },
            editor: {
              default: [],
              items: {
                properties: {
                  givenName: {
                    type: ['string', 'null'],
                  },
                  surname: {
                    type: ['string', 'null'],
                  },
                  role: {
                    type: ['string', 'null'],
                  },
                },
                type: ['object'],
              },
              type: 'array',
            },

            pub_date: {
              default: null,
              type: ['string', 'null'],
            },
            pub_loc: {
              type: ['string', 'null'],
            },
            pub_name: {
              type: ['string', 'null'],
            },
            nlmId: {
              type: ['string', 'null'],
            },
            copyrightStatement: {
              type: ['string', 'null'],
            },
            copyrightYear: {
              type: ['string', 'null'],
            },
            copyrightHolder: {
              type: ['string', 'null'],
            },
            openAccess: {
              type: ['boolean', 'null'],
            },
            licenceType: {
              type: ['string', 'null'],
            },
            otherLicenceType: {
              type: ['string', 'null'],
            },
            licenceStatement: {
              type: ['string', 'null'],
            },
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
              },
              properties: {
                contributors: {
                  type: ['boolean', false],
                },
                publisher: {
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
          },
          type: ['object'],
        },
        status: {
          enum: [
            'new-book',
            'converting',
            'in-production',
            'error',
            'preview',
            'in-review',
            'published',
            'publishing',
          ],
          type: ['string', 'new-book'],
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
        fileCover: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        domainId: {
          type: ['string', 'null'],
        },
        domain: {
          type: ['string', 'null'],
        },
        abstract: {
          type: ['string', 'null'],
        },
        abstractTitle: {
          type: ['string', 'null'],
        },
        alias: {
          type: ['integer', 'null'],
        },
      },
      required: ['title'],
      type: 'object',
    }
  }

  getOrganisation() {
    return this.$query().joinEager('organisation')
  }

  getFile(trx) {
    return this.$query(trx).joinEager('bookCover')
  }

  static domainSchema() {
    return {
      attributes: {
        'toc-pub-info': 'settings.toc.fullBookCitations',
        'collection-auto-rebuild': 'groupBooksBy',
        'collection-sort': 'settings.order_books_by',
        'collection-group': 'collectionGroup',
      },
      properties: {},
    }
  }

  static groupBooksBy(data) {
    return data.settings.group_books_by === 'customGroupTitles' ? 'yes' : 'no'
  }

  static collectionGroup(data) {
    if (data.settings.group_books === false) return 'NONE'
    if (data.settings.group_books_by === 'customGroupTitles') return 'NONE'
    return data.settings.group_books_by
  }

  static Teams() {
    return {
      author: {
        name: 'Author',
      },

      editor: {
        name: 'Editor',
      },

      previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = Collection
