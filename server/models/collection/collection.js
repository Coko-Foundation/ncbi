/* eslint-disable global-require */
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
    const { model: Book } = require('../book')
    return {
      books: {
        relation: Model.HasManyRelation,
        modelClass: Book,
        join: {
          from: 'collections.id',
          to: 'books.collection_id',
        },
      },
      organisation: {
        join: {
          from: 'collections.organisation_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
      fileCover: {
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
        collectionType: {
          type: ['string', 'collection'],
        },
        components: {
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
            'new-collection',
            'new-book',
            'submission-errors',
            'new-upload',
            'in-production',
            'converting',
            'tagging',
            'failed',
            'conversion-errors',
            'loading-preview',
            'loading-errors',
            'preview',
            'in-review',
            'approve',
            'published',
            'publishing',
            'publish-failed',
            'new-version',
          ],
          type: ['string', 'new-collection'],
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
    return this.$query(trx).joinEager('fileCover')
  }

  getBooks(trx) {
    return this.$query(trx).joinEager('books')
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

  async updateCollectionStatus(transaction) {
    const { books } = await this.getBooks(transaction).debug()

    let collectionStatus = null

    if (books.every(x => x.status === books[0].status)) {
      collectionStatus = books[0].status
    } else {
      collectionStatus = 'in-production'
    }

    if (collectionStatus !== this.status) {
      await this.$query(transaction).patch({
        status: collectionStatus,
      })
    }
  }

  static async addBookToCollection({ collectionId, bookId }, transaction) {
    const currentCollection = await Collection.query(transaction).findOne({
      id: collectionId,
    })

    currentCollection.components.unshift(bookId)

    await Collection.query(transaction)
      .patch({
        components: currentCollection.components,
      })
      .where('id', collectionId)

    await currentCollection.updateCollectionStatus(transaction)
  }
}

module.exports = Collection
