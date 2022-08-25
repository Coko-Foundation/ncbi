/* eslint-disable global-require */
const BaseModel = require('@pubsweet/base-model')
const { Model } = require('objection')

const {
  booleanDefaultFalse,
  booleanNullable,
  id,
  idNullable,
  string,
  stringNullable,
  stringNullableDefaultNull,
  stringNullableDefaultEmpty,
  arrayOfStringsDefaultEmpty,
} = require('../_helpers/types')

class PublishedFileVersion extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'publishedFileVersion'
  }

  static get tableName() {
    return 'published_file_versions'
  }

  static get relationMappings() {
    const { model: Book } = require('../book')
    const { model: BookComponent } = require('../bookComponent')
    const { model: FileVersionModel } = require('../fileVersion')

    return {
      book: {
        join: {
          from: 'published_file_versions.book_id',
          to: 'books.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
      bookComponent: {
        join: {
          from: 'published_file_versions.book_component_id',
          to: 'book_component.id',
        },
        modelClass: BookComponent,
        relation: Model.BelongsToOneRelation,
      },
      fileVersion: {
        join: {
          from: 'published_file_versions.file_version_id',
          to: 'file_versions.id',
        },
        modelClass: FileVersionModel,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    return {
      type: 'object',
      required: ['bookId', 'bookComponentId', 'fileVersionId'],
      properties: {
        bookId: id,
        bookComponentId: id,
        fileVersionId: id,
        bookComponentVersionName: stringNullable,
        fileVersionName: stringNullable,
        bookVersionName: stringNullable,
        bookMetadata: {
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
            url: null,
            fileId: null,
            filename: '',
          },
          properties: {
            author: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  affiliation: arrayOfStringsDefaultEmpty,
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
                  affiliation: arrayOfStringsDefaultEmpty,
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
            url: stringNullable,
            fileId: idNullable,
            filename: stringNullableDefaultEmpty,
          },
        },
        bookComponentMetadata: {
          type: 'object',
          additionalProperties: false,
          default: {
            abstractId: null,
            abstractTitle: null,
            alt_title: '',
            author: [],
            collaborativeAuthors: [],
            book_component_id: '',
            chapter_number: null,
            date_created: null,
            date_updated: null,
            date_revised: null,
            date_publication: null,
            date_publication_format: null,
            doi: null,
            editor: [],
            fileId: null,
            filename: '',
            grants: [],
            language: 'en',
            section_details: [],
            section_titles: [],
            sub_title: '',
            url: null,
            hideInTOC: false,
          },
          properties: {
            abstractId: stringNullable,
            abstractTitle: stringNullable,
            alt_title: stringNullable,
            author: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                properties: {
                  affiliation: arrayOfStringsDefaultEmpty,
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
              type: 'array',
            },
            book_component_id: stringNullable,
            chapter_number: stringNullable,
            date_created: stringNullableDefaultEmpty,
            date_publication: stringNullableDefaultEmpty,
            date_publication_format: stringNullableDefaultEmpty,
            date_revised: stringNullableDefaultEmpty,
            date_updated: stringNullableDefaultEmpty,
            doi: stringNullable,
            editor: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                properties: {
                  affiliation: arrayOfStringsDefaultEmpty,
                  degrees: stringNullable,
                  email: stringNullable,
                  givenName: stringNullable,
                  role: stringNullable,
                  suffix: stringNullable,
                  surname: stringNullable,
                },
              },
            },
            fileId: idNullable,
            filename: stringNullableDefaultEmpty,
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
                  country: string,
                  institution_acronym: string,
                  institution_code: string,
                  institution_name: string,
                  number: string,
                },
              },
            },
            language: {
              default: 'en',
              ...stringNullable,
            },
            section_details: {
              type: 'array',
              default: [],
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'title'],
                properties: {
                  id: string,
                  label: stringNullable,
                  title: string,
                },
              },
            },
            section_titles: {
              type: 'array',
              default: [],
              items: string,
            },
            sub_title: stringNullable,
            url: stringNullable,
            hideInTOC: booleanDefaultFalse,
          },
        },
      },
    }
  }
}

module.exports = PublishedFileVersion
