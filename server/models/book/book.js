/* eslint-disable no-param-reassign */
/* eslint-disable global-require */
const { Model } = require('objection')
const cloneDeep = require('lodash/cloneDeep')

const BaseModel = require('@pubsweet/base-model')

const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

// const { StatusService } = require('../../services/statusService/statusService')
const {
  boolean,
  booleanDefaultFalse,
  booleanNullable,
  dateTime,
  id,
  idNullable,
  integerNullable,
  string,
  stringNullable,
  stringNullableDefaultNull,
} = require('../_helpers/types')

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
      type: 'object',
      required: ['organisationId', 'title'],
      default: {
        agreement: false,
        publishedDate: null,
      },
      properties: {
        abstract: stringNullable,
        abstractTitle: stringNullable,
        agreement: boolean,
        alias: integerNullable,
        altTitle: stringNullable,
        bookSubmitId: stringNullable,
        collectionId: idNullable,
        divisions: {
          type: ['array', 'null'],
          default: [],
          items: idNullable,
        },
        domain: stringNullable,
        domainId: stringNullable,
        edition: stringNullable,
        fileAbstract: stringNullable,
        fileCover: idNullable,
        metadata: {
          type: 'object',
          additionalProperties: false,
          default: {
            author: [],
            collaborativeAuthors: [],
            copyrightHolder: '',
            copyrightStatement: '',
            copyrightYear: '',
            dateCreated: { day: null, month: null, year: null },
            dateUpdated: { day: null, month: null, year: null },
            doi: '',
            editor: [],
            grants: [],
            isbn: '',
            issn: '',
            language: 'en',
            licenseStatement: '',
            licenseType: '',
            nlmId: '',
            notes: [],
            openAccess: false,
            openAccessLicense: false,
            otherLicenseType: '',
            pub_loc: '',
            pub_name: '',
            pubDate: {
              date: {
                day: null,
                month: null,
                year: null,
              },
              dateRange: {
                startYear: null,
                startMonth: null,
                endYear: null,
                endMonth: null,
              },
              dateType: null,
              publicationFormat: null,
            },
            sourceType: '',
            volume: '',
          },
          properties: {
            author: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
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
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  givenName: stringNullable,
                },
              },
              type: 'array',
            },
            copyrightHolder: stringNullable,
            copyrightStatement: stringNullable,
            copyrightYear: stringNullable,
            dateCreated: {
              type: 'object',
              additionalProperties: false,
              default: {
                day: null,
                month: null,
                year: null,
              },
              properties: {
                day: stringNullable,
                month: stringNullable,
                year: stringNullable,
              },
            },
            dateUpdated: {
              type: 'object',
              additionalProperties: false,
              default: {
                day: null,
                month: null,
                year: null,
              },
              properties: {
                day: stringNullable,
                month: stringNullable,
                year: stringNullable,
              },
            },
            doi: stringNullable,
            editor: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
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
                  apply: booleanDefaultFalse,
                  country: string,
                  institution_acronym: string,
                  institution_code: string,
                  institution_name: string,
                  number: string,
                },
              },
            },
            isbn: string,
            issn: stringNullableDefaultNull,
            language: string,
            licenseStatement: stringNullable,
            licenseType: stringNullable,
            nlmId: stringNullable,
            notes: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['type', 'description'],
                properties: {
                  type: string,
                  title: stringNullable,
                  description: string,
                },
              },
            },
            openAccess: booleanNullable,
            openAccessLicense: booleanNullable,
            otherLicenseType: stringNullable,
            pub_loc: stringNullable,
            pub_name: stringNullable,
            pubDate: {
              type: 'object',
              additionalProperties: false,
              default: {
                dateType: null,
                publicationFormat: null,
                date: {
                  day: null,
                  month: null,
                  year: null,
                },
                dateRange: {
                  startYear: null,
                  startMonth: null,
                  endYear: null,
                  endMonth: null,
                },
              },
              properties: {
                date: {
                  type: 'object',
                  additionalProperties: false,
                  default: {
                    day: null,
                    month: null,
                    year: null,
                  },
                  properties: {
                    day: stringNullable,
                    month: stringNullable,
                    year: stringNullable,
                  },
                },
                dateRange: {
                  type: 'object',
                  additionalProperties: false,
                  default: {
                    startYear: null,
                    startMonth: null,
                    endYear: null,
                    endMonth: null,
                  },
                  properties: {
                    startMonth: stringNullable,
                    startYear: stringNullable,
                    endYear: stringNullable,
                    endMonth: stringNullable,
                  },
                },
                dateType: {
                  ...stringNullable,
                  default: null,
                  enum: ['pub', 'pubr', null],
                },
                publicationFormat: {
                  ...stringNullable,
                  default: null,
                  enum: ['electronic', 'print', null],
                },
              },
            },
            sourceType: stringNullable,
            volume: stringNullable,
          },
        },
        organisationId: id,
        ownerId: idNullable,
        publishedDate: dateTime,
        settings: {
          additionalProperties: false,
          default: {
            approvalOrgAdminEditor: false,
            approvalPreviewer: false,
            bookLevelLinks: false,
            chapterIndependently: false,
            createPdf: false,
            createVersionLink: false,
            createWholebookPdf: false,
            multiplePublishedVersions: false,
            toc: {
              add_body_to_parts: false,
              allTitle: false,
              contributors: false,
              documentHistory: false,
              group_chapters_in_parts: false,
              order_chapters_by: 'manual',
              subtitle: false,
              tocMaxDepth: null,
            },
          },
          properties: {
            alternateVersionsPdf: boolean,
            alternateVersionsPdfBook: boolean,
            approvalOrgAdminEditor: boolean,
            approvalPreviewer: boolean,
            bookLevelAffiliationStyle: stringNullable,
            bookLevelLinks: boolean,
            bookLevelLinksMarkdown: stringNullable,
            chapterIndependently: boolean,
            chapterLevelAffiliationStyle: stringNullable,
            citationSelfUrl: stringNullable,
            citationType: stringNullable,
            createPdf: boolean,
            createVersionLink: boolean,
            createWholebookPdf: boolean,
            displayObjectsLocation: stringNullable,
            footnotesDecimal: boolean,
            formatChapterDate: stringNullable,
            formatPublicationDate: stringNullable,
            indexChaptersInPubmed: boolean,
            indexInPubmed: boolean,
            multiplePublishedVersions: boolean,
            publisher: id,
            publisherUrl: stringNullable,
            questionAnswerStyle: stringNullable,
            referenceListStyle: stringNullable,
            specialPublisherLinkText: stringNullable,
            specialPublisherLinkUrl: stringNullable,
            toc: {
              type: 'object',
              additionalProperties: false,
              // default: {
              //   add_body_to_parts: false,
              //   allTitle: false,
              //   contributors: false,
              //   documentHistory: false,
              //   group_chapters_in_parts: false,
              //   order_chapters_by: 'manual',
              //   subtitle: false,
              //   tocMaxDepth: null,
              // },
              properties: {
                add_body_to_parts: boolean,
                allTitle: boolean,
                contributors: boolean,
                documentHistory: boolean,
                group_chapters_in_parts: boolean,
                order_chapters_by: stringNullable,
                subtitle: boolean,
                tocMaxDepth: stringNullable,
              },
            },
            tocExpansionLevel: stringNullable,
            UKPMC: boolean,
            versionLinkText: stringNullable,
            versionLinkUri: stringNullable,
            xrefAnchorStyle: stringNullable,
            // qaStatus: 'journal_qa_status',
            // releaseStatus: 'live_in_pmc',
          },
        },
        status: {
          default: 'new-book',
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
          ...string,
        },
        subTitle: stringNullable,
        title: stringNullable,
        fundedContentType: stringNullable,
        workflow: {
          default: 'word',
          ...string,
        },
        version: {
          default: '1',
          ...string,
        },
        parentId: idNullable,
      },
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

  getVersion(fundedContentType, version) {
    const parentId = this.parentId || this.id

    const whereClause = {
      parentId,
      fundedContentType,
      version,
    }

    return Book.query().findOne(whereClause)
  }

  getCollection(trx) {
    return this.$query(trx).joinEager('collection')
  }

  getFile(trx) {
    return this.$query(trx).joinEager('bookCover')
  }

  getFileAbstract() {
    return this.$query().joinEager('abstractCover')
  }

  async updateStatus(transaction = null) {
    const { model: BookComponent } = require('../bookComponent')
    let status = null

    const bookComponents = await BookComponent.query(transaction).where({
      bookId: this.id,
      parentId: null,
    })

    if (this.settings.chapterIndependently) {
      const noPartComponents = bookComponents.filter(
        x => x.componentType !== 'part',
      )

      if (
        noPartComponents.every(bc => bc.status === noPartComponents[0].status)
      ) {
        status = noPartComponents[0].status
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
      const book = await Book.query(transaction).findOne({ id: this.id })

      if (book.collectionId) {
        const { collection } = await this.$query(transaction).joinEager(
          'collection',
        )

        await collection.updateCollectionStatus(transaction)
      }
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async filterUUIDsByLatestPyublishedVersion(uuidx) {
    const { model: BookComponent } = require('../bookComponent')

    const latestPublishedVersion = await BookComponent.query()
      .where({
        status: 'published',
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
        bookComponent.convertedFile = await BookComponent.getFiles()
          .where({ 'file_versions.category': 'converted' })
          .for(bookComponent.id)
          .orderByRaw('file_versions.version_name::int desc')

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
                await Promise.all(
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
    const { model: Toc } = require('../toc')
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

    // create toc
    if (data.settings.chapterIndependently) {
      await Toc.query(transaction).insertAndFetch({
        bookId: book.id,
        collectionId: null,
        status: 'unpublished',
        title: 'Table of contents',
        ownerId: this.userId,
      })
    }

    return savedBook
  }

  async getBookWithAppliedCollectionValues() {
    if (!this.collectionId) return this

    const { model: Collection } = require('../collection')

    try {
      const collection = await Collection.query()
        .findById(this.collectionId)
        .throwIfNotFound()

      const modifiedBook = cloneDeep(this)
      const isChapterProcessed = modifiedBook.settings.chapterIndependently
      const isWholeBook = !isChapterProcessed
      const isPdf = modifiedBook.workflow === 'pdf'

      // TO DO -- APPLY COVER

      const {
        applyCoverToBooks,
        applyPublisherToBooks,
        applyPermissionsToBooks,

        notes,

        // PUBLISHER SECTION
        /* eslint-disable camelcase */
        pub_loc,
        pub_name,
        /* eslint-enable camelcase */

        // PERMISSIONS SECTION
        copyrightStatement,
        licenseStatement,
        licenseType,
        openAccessLicense,

        // SOURCE TYPE SECTION
        chapterProcessedSourceType,
        wholeBookSourceType,
      } = collection.metadata

      if (applyCoverToBooks) {
        modifiedBook.fileCover = collection.fileCover
      }

      if (applyPublisherToBooks && isChapterProcessed) {
        /* eslint-disable camelcase */
        modifiedBook.metadata.pub_loc = pub_loc
        modifiedBook.metadata.pub_name = pub_name
        /* eslint-enable camelcase */
      }

      if (applyPermissionsToBooks && isPdf) {
        modifiedBook.metadata.copyrightStatement = copyrightStatement
        modifiedBook.metadata.licenseStatement = licenseStatement
        modifiedBook.metadata.licenseType = licenseType
        modifiedBook.metadata.openAccessLicense = openAccessLicense
      }

      if (isPdf) {
        const appliedNotes = notes.filter(n => n.applyNotePdf) || []

        modifiedBook.metadata.notes = [
          ...appliedNotes,
          ...modifiedBook.metadata.notes,
        ]
      }

      if (isChapterProcessed) {
        modifiedBook.metadata.sourceType = chapterProcessedSourceType
      }

      if (isWholeBook) {
        modifiedBook.metadata.sourceType = wholeBookSourceType
      }

      return modifiedBook
    } catch (e) {
      throw new Error(e)
    }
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
