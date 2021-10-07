/* eslint-disable no-param-reassign */
/* eslint-disable global-require */
const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { Team } = require('@pubsweet/models')

// const { StatusService } = require('../../services/statusService/statusService')

class Book extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'book'
  }

  static get tableName() {
    return 'books'
  }

  // static async beforeInsert({ transaction, inputItems }) {
  //   super.beforeInsert()
  //   const item = [inputItems]

  //   if (item.status) {
  //     this.status = await StatusService.updateEntity(item, transaction)
  //   }
  // }

  // static async beforeUpdate({ transaction, asFindQuery }) {
  //   super.beforeUpdate()

  //   if (this.status) {
  //     const [entity] = await asFindQuery()
  //     this.status = await StatusService.updateEntity(entity, transaction)
  //   }
  // }

  static get relationMappings() {
    const { model: Organisation } = require('../organisation')
    const { model: File } = require('../file')
    const { model: Division } = require('../division')
    const { model: Collection } = require('../collection')
    return {
      divisions: {
        join: {
          from: 'books.id',
          to: 'divisions.book_id',
        },
        modelClass: Division,
        relation: Model.HasManyRelation,
      },
      collection: {
        join: {
          from: 'books.collection_id',
          to: 'collections.id',
        },
        modelClass: Collection,
        relation: Model.BelongsToOneRelation,
      },
      organisation: {
        join: {
          from: 'books.organisation_id',
          to: 'organisations.id',
        },
        modelClass: Organisation,
        relation: Model.BelongsToOneRelation,
      },
      bookCover: {
        join: {
          from: 'books.file_cover',
          to: 'files.id',
        },
        modelClass: File,
        relation: Model.HasOneRelation,
      },
      abstractCover: {
        join: {
          from: 'books.file_abstract',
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
        abstract: {
          type: ['string', 'null'],
        },
        abstractTitle: {
          type: ['string', 'null'],
        },
        agreement: {
          type: ['boolean', false],
        },
        collectionId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        publishedDate: {
          default: null,
          type: ['string', 'null'],
        },
        divisions: {
          default: [],
          items: {
            format: 'uuid',
            type: ['string', 'null'],
          },
          type: 'array',
        },
        ownerId: {
          type: ['string', 'null'],
        },
        edition: {
          type: ['string', 'null'],
        },
        fileCover: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        fileAbstract: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        fileToc: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        domainId: {
          type: ['string', 'null'],
        },
        domain: {
          type: ['string', 'null'],
        },
        bookSubmitId: {
          type: ['string', 'null'],
        },
        metadata: {
          default: {
            author: [],
            editor: [],
            language: 'en',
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
            editor: {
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
            language: {
              type: ['string', 'en'],
            },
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
            type: ['object'],
          },
          type: ['object'],
        },
        organisationId: {
          format: 'uuid',
          type: ['string'],
        },
        settings: {
          default: {
            chapterIndependently: false,
            wholeBook: false,
            eachChapter: false,
            multiplePublishedVersions: false,
            publishPdfDownload: false,
            approvalOrgAdminEditor: false,
            approvalPreviewer: false,
            ignoreBookOrderFile: false,
            toc: {
              allTitle: false,
              contributors: false,
              documentHistory: false,
              tocMaxDepth: null,
              group_chapters_in_parts: false,
              add_body_to_parts: false,
              order_chapters_by: 'manual',
              subtitle: false,
            },
            citationType: 0,
          },
          properties: {
            chapterIndependently: {
              type: ['boolean', false],
            },
            citationType: {
              type: ['number'],
            },
            formatPublicationDate: {
              type: ['string', 'null'],
            },
            formatChapterDate: {
              type: ['string', 'null'],
            },
            // wholeBook
            'create-wholebook-pdf': {
              type: ['boolean', false],
            },
            ignoreBookOrderFile: {
              type: ['boolean', false],
            },
            'alternate-versions-pdf-book': {
              type: ['boolean', false],
            },
            // eachChapter
            'alternate-versions-pdf': {
              type: ['boolean', false],
            },
            'create-pdf': {
              type: ['boolean', false],
            },
            // multiplePublishedVersions
            'issue-versions': {
              type: ['boolean', false],
            },
            publishPdfDownload: {
              type: ['boolean', false],
            },
            approvalOrgAdminEditor: {
              type: ['boolean', false],
            },
            approvalPreviewer: {
              type: ['boolean', false],
            },
            toc: {
              properties: {
                allTitle: {
                  type: ['boolean', false],
                },
                contributors: {
                  type: ['boolean', false],
                },
                documentHistory: {
                  type: ['boolean', false],
                },
                tocMaxDepth: {
                  type: ['string', 'null'],
                },
                group_chapters_in_parts: {
                  type: ['boolean', false],
                },
                add_body_to_parts: {
                  type: ['boolean', false],
                },
                order_chapters_by: {
                  default: 'manual',
                  type: ['string', 'null'],
                },
                subtitle: {
                  type: ['boolean', false],
                },
              },
              type: ['object'],
            },
            type: ['object'],
          },
        },
        status: {
          enum: [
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
            'error', // TODO deprecated after changing the errors
            'new-version',
          ],
          type: ['string', 'new-book'],
        },
        title: {
          type: ['string', 'null'],
        },
        subTitle: {
          type: ['string', 'null'],
        },
        altTitle: {
          type: ['string', 'null'],
        },
        workflow: {
          type: ['string', 'word'],
        },
        alias: {
          type: ['integer', 'null'],
        },
      },
      required: ['organisationId', 'title'],
      type: 'object',
    }
  }

  getOrganisation() {
    return this.$query().joinEager('organisation')
  }

  getDivisions(trx) {
    const { model: Division } = require('../division')

    return this.$query(trx)
      .joinEager('divisions')
      .orderByRaw(
        `array_position(array['${Division.DivisionConfig.join(
          "'::text,'",
        )}'::text], label)`,
      )
  }

  static getBookComponentsByVersion(bookId, versionName) {
    const { model: BookComponent } = require('../bookComponent')

    const whereClause = versionName
      ? { bookId, versionName }
      : { bookId, parentId: null }

    return BookComponent.query().where(whereClause)
  }

  getFile(trx) {
    return this.$query(trx).joinEager('bookCover')
  }

  getFileAbstract() {
    return this.$query().joinEager('abstractCover')
  }

  async updateCollectionStatus(transaction) {
    const { collection: currentCollection } = await this.$query(
      transaction,
    ).joinEager('collection')

    const allCollectionBooks = await Book.query(transaction).whereIn(
      'id',
      currentCollection.books,
    )

    let collectionStatus = null

    if (allCollectionBooks.every(x => x.status === this.status)) {
      collectionStatus = this.status
    } else {
      collectionStatus = 'in-production'
    }

    if (collectionStatus !== currentCollection.status) {
      await currentCollection.$query(transaction).patch({
        status: collectionStatus,
      })
    }
  }

  async updateStatus(transaction = null) {
    const { model: BookComponent } = require('../bookComponent')
    let status = null

    const bookComponents = await BookComponent.query(transaction).where({
      bookId: this.id,
      parentId: null,
    })

    if (this.settings.chapterIndependently) {
      if (bookComponents.every(bc => bc.status === bookComponents[0].status)) {
        status = bookComponents[0].status
      } else {
        status = 'in-production'
      }
    } else {
      const bookComponentFiles = await BookComponent.latestComponentFiles(
        bookComponents[0],
        null,
        transaction,
      )

      const sourceAndConverted = bookComponentFiles.filter(
        bcf => bcf.category === 'source' || bcf.category === 'converted',
      )

      if (sourceAndConverted.length > 0) {
        status = bookComponents[0].status
      }
    }

    if (status) {
      await Book.query(transaction).patch({ status }).findOne({ id: this.id })
      const book = await Book.query().findOne({ id: this.id })

      if (book.collectionId) {
        await this.updateCollectionStatus(transaction)
      }
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async filterUUIDsByLatestPyublishedVersion(uuidx) {
    const { model: BookComponent } = require('../bookComponent')

    const latestPublishedVersion = await BookComponent.query()
      .where({
        status: 'published',
        componentType: 'chapter',
      })
      .andWhere(builder => {
        builder.orWhere({
          id: uuidx,
          parentId: null,
        })

        builder.orWhere({
          parentId: uuidx,
        })
      })
      .orderByRaw('book_component.version_name::int desc')
      .limit(1)

    if (latestPublishedVersion && latestPublishedVersion.length === 1) {
      return latestPublishedVersion[0].id
    }

    return uuidx
  }

  // eslint-disable-next-line class-methods-use-this
  async loadBookComponents(bookComponentUUIDArray, options) {
    const { model: BookComponent } = require('../bookComponent')
    const partsOn = options.group_chapters_in_parts === true

    bookComponentUUIDArray = await Promise.all(
      bookComponentUUIDArray.map(async uuidx => {
        return this.filterUUIDsByLatestPyublishedVersion(uuidx)
      }),
    )

    let bcs = await BookComponent.query()
      .skipUndefined()
      .whereIn('id', bookComponentUUIDArray)
      .andWhere(builder => {
        if (((options || {}).statusfilter || []).length > 0) {
          builder.orWhereIn('status', (options || {}).statusfilter)
        }

        if (partsOn) {
          builder.orWhereIn('component_type', ['part'])
        }
      })
      .orderByRaw(
        `array_position(array['${bookComponentUUIDArray.join(
          "'::uuid,'",
        )}'::uuid], id)`,
      )

    return (bcs = await Promise.all(
      (bcs || []).map(async bookComponent => {
        bookComponent.convertedFile = await BookComponent.getFiles({})
          .where({ 'book_component_files.category': 'converted' })
          .for(bookComponent.id)
          .orderByRaw('book_component_files.version_name::int desc')

        return bookComponent
      }),
    ))
  }

  async getBookComponentsByDivision(options) {
    const { divisions } = await this.getDivisions()

    const partsOn = options.group_chapters_in_parts === true

    return Promise.all(
      divisions.map(async division => {
        if (division.bookComponents.length > 0) {
          division.bookComponents = await this.loadBookComponents(
            division.bookComponents,
            options,
          )
        }

        // Second level of hierarchy

        if (partsOn && division.bookComponents) {
          division.bookComponents = await Promise.all(
            division.bookComponents.map(async bc => {
              if (bc.bookComponents.length > 0) {
                bc.secondLevel = await this.loadBookComponents(
                  bc.bookComponents,
                  options,
                )

                // Go down one more level. This is the third, and last, in the allowed hierarchy
                bc.secondLevelbook = await Promise.all(
                  bc.secondLevel.map(async bc2nd => {
                    if (bc2nd.bookComponents.length > 0) {
                      bc2nd.secondLevel = await this.loadBookComponents(
                        bc2nd.bookComponents,
                        options,
                      )
                    } else {
                      bc2nd.secondLevel = []
                    }

                    return bc
                  }),
                )
              } else {
                bc.secondLevel = []
              }

              return bc
            }),
          )
        }

        return division
      }),
    )
  }

  static async create({ transaction, ...data }) {
    const { model: Division } = require('../division')
    // Create Book
    const book = new Book(data)
    const savedBook = await book.save(transaction)

    // Create Division
    const createdDivisions = await Promise.all(
      Division.DivisionConfig.map(
        async label =>
          // eslint-disable-next-line no-return-await
          await new Division({
            bookComponents: [],
            bookId: book.id,
            label,
          }).save(transaction),
      ),
    )

    // Update Divisions to the book
    savedBook.divisions = createdDivisions.map(d => d.id)

    await savedBook.save(transaction)

    const bookTeams = Book.Teams()

    savedBook.teams = await Promise.all(
      Object.keys(bookTeams).map(
        async team =>
          // eslint-disable-next-line no-return-await
          await Team.query(transaction).upsertGraphAndFetch({
            name: bookTeams[team].name,
            objectId: savedBook.id,
            objectType: savedBook.type,
            role: team,
          }),
      ),
    )

    return savedBook
  }

  static Teams() {
    return {
      author: {
        name: 'Author',
      },
      // copyeditor: {
      //   name: 'Copy Editor',
      // },
      editor: {
        name: 'Editor',
      },
      // peerReviewer: {
      //   name: 'Peer Reviewer',
      // },
      previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = Book
