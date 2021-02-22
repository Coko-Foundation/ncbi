/* eslint-disable global-require */
const { Model } = require('objection')
const BaseModel = require('@pubsweet/base-model')
const { model: BookComponent } = require('../bookComponent')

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
    const { model: File } = require('../file')

    return {
      divisions: {
        join: {
          from: 'books.id',
          to: 'divisions.book_id',
        },
        modelClass: Division,
        relation: Model.HasManyRelation,
      },
      file: {
        join: {
          from: 'books.fileId',
          to: 'files.id',
        },
        modelClass: File,
        relation: Model.HasOneRelation,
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
        abstract: {
          type: ['string', 'null'],
        },
        agreement: {
          type: ['boolean', false],
        },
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
          default: {
            author: [],
            bookId: '',
            editor: [],
            language: 'en',
            pub_date: null,
            pub_loc: '',
            pub_name: '',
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
            bookId: {
              type: ['string', 'null'],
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
            type: ['object'],
          },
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
            requireApprovalPreview: false,
            toc: {},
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
            requireApprovalPreview: {
              type: ['boolean', false],
            },
            toc: {
              default: {
                display_headings: 'chapterTitle',
                order_chapters_by: 'manual',
              },
              properties: {
                alt_title: {
                  type: ['boolean', false],
                },
                author: {
                  type: ['boolean', false],
                },
                date_created: {
                  type: ['boolean', false],
                },
                date_updated: {
                  type: ['boolean', false],
                },
                display_headings: {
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

  getDivisions() {
    const { model: Division } = require('../division')

    return this.$query()
      .joinEager('divisions')
      .orderByRaw(
        `array_position(array['${Division.DivisionConfig.join(
          "'::text,'",
        )}'::text], label)`,
      )
  }

  static getBookComponentsByVersion(bookId, versionName) {
    const whereClause = versionName
      ? { bookId, versionName }
      : { bookId, parentId: null }

    return BookComponent.query().where(whereClause)
  }

  getFile() {
    return this.$query().joinEager('file')
  }
}

module.exports = Book
