/* eslint-disable global-require */
const { Model } = require('objection')
const { without } = require('lodash')

const BaseModel = require('@pubsweet/base-model')
const { logger } = require('@coko/server')

const DomainTranslation = require('../../services/domainTranslation/domainTranslation')
const { domainRequest } = require('../../services/axiosService')
const { model: Organisation } = require('../organisation')
const { model: File } = require('../file')

const {
  arrayOfIdsDefaultEmpty,
  boolean,
  booleanDefaultFalse,
  booleanNullable,
  stringNullable,
} = require('../_helpers/types')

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
          enum: ['bookSeries', 'funded'],
          type: 'string',
        },
        components: arrayOfIdsDefaultEmpty,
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
                  givenName: stringNullable,
                },
                type: ['object'],
              },
              type: 'array',
            },
            editor: {
              default: [],
              items: {
                properties: {
                  givenName: stringNullable,
                  surname: stringNullable,
                  role: stringNullable,
                },
                type: ['object'],
              },
              type: 'array',
            },

            pub_date: stringNullable,
            pub_loc: stringNullable,
            pub_name: stringNullable,
            nlmId: stringNullable,
            copyrightStatement: stringNullable,
            copyrightYear: stringNullable,
            copyrightHolder: stringNullable,
            openAccess: booleanNullable,
            licenceType: stringNullable,
            otherLicenceType: stringNullable,
            licenceStatement: stringNullable,
          },
          type: ['object'],
        },
        settings: {
          additionalProperties: false,
          default: {
            approvalOrgAdminEditor: false,
            citationSelfUrl: null,
            groupBooks: false,
            groupBooksBy: null,
            isCollectionGroup: false,
            orderBooksBy: null,
            publisherUrl: null,
            toc: {
              contributors: false,
              fullBookCitations: false,
              publisher: false,
            },
            UKPMC: false,
          },
          properties: {
            approvalOrgAdminEditor: booleanDefaultFalse,
            citationSelfUrl: stringNullable,
            groupBooks: booleanDefaultFalse,
            groupBooksBy: stringNullable,
            isCollectionGroup: boolean,
            orderBooksBy: stringNullable,
            publisherUrl: stringNullable,
            toc: {
              additionalProperties: false,
              default: {
                contributors: false,
                fullBookCitations: false,
                publisher: false,
              },
              properties: {
                contributors: booleanDefaultFalse,
                fullBookCitations: booleanDefaultFalse,
                publisher: booleanDefaultFalse,
              },
              type: ['object'],
            },
            UKPMC: booleanDefaultFalse,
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
    const { model: Book } = require('../book')

    const book = await Book.query(transaction)
      .findById(bookId)
      .throwIfNotFound()

    const currentCollection = await Collection.query(transaction).findOne({
      id: collectionId,
    })

    if (currentCollection.components.includes(bookId)) return

    const { data: bookTemplateResponse } = await domainRequest(
      `domains/${book.domainId}`,
      'GET',
    )

    if (bookTemplateResponse.meta.status !== 'ok') {
      logger.error(bookTemplateResponse.body)
      throw new Error('Get domain details request failed')
    }

    const bookTemplate = bookTemplateResponse.body

    const bookCollectionNamePatch = DomainTranslation.createBookCollectionNameUpdateObject(
      bookTemplate,
      currentCollection.domain,
    )

    const { data: updatedData } = await domainRequest(
      `domains/${book.domainId}/`,
      'PATCH',
      bookCollectionNamePatch,
    )

    if (updatedData.meta && updatedData.meta.status !== 'ok') {
      logger.error(updatedData.body)
      throw new Error('Update domain request failed')
    }

    currentCollection.components.unshift(bookId)

    await Collection.query(transaction).findById(collectionId).patch({
      components: currentCollection.components,
    })

    await currentCollection.updateCollectionStatus(transaction)

    // Update book settings
    const currentCollectionSettings = currentCollection.settings
    const { approvalOrgAdminEditor } = currentCollectionSettings

    const currentBookSettings = book.settings

    // these are the settings where the collection overrides the book settings
    // if you edit this, make sure to also edit the update collection command
    // (if the overriding value changes in the collection, it should change in
    // all the collection books)
    const bookPatchData = {
      settings: {
        ...currentBookSettings,
      },
    }

    const isWholeBook = !currentBookSettings.chapterIndependently

    if (isWholeBook) {
      bookPatchData.settings.approvalOrgAdminEditor = approvalOrgAdminEditor
    }

    await Book.query(transaction).findById(bookId).patch(bookPatchData)
  }

  static async removeBookFromCollection({ collectionId, bookId }, transaction) {
    const currentCollection = await Collection.query(transaction).findOne({
      id: collectionId,
    })

    const newComponents = without(currentCollection.components, bookId)

    await Collection.query(transaction).findById(collectionId).patch({
      components: newComponents,
    })
  }
}

module.exports = Collection
