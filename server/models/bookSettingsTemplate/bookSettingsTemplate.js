const BaseModel = require('@pubsweet/base-model')

const {
  booleanNullable,
  id,
  string,
  stringNullable,
} = require('../_helpers/types')

class BookSettingsTemplate extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'bookSettingsTemplate'
  }

  static get tableName() {
    return 'book_settings_templates'
  }

  static get schema() {
    return {
      type: 'object',
      required: [
        'organizationId',
        'templateType',
        'domainId',
        'domainName',
        'values',
      ],
      properties: {
        organizationId: id,
        collectionId: id,
        templateType: {
          enum: ['chapterProcessed', 'wholeBook'],
        },
        domainId: string,
        domainName: string,
        values: {
          type: 'object',
          required: [],
          additionalProperties: false,
          properties: {
            settings: {
              type: 'object',
              additionalProperties: false,
              properties: {
                approvalOrgAdminEditor: booleanNullable,
                approvalPreviewer: booleanNullable,
                citationType: stringNullable,
                toc: {
                  add_body_to_parts: booleanNullable,
                  group_chapters_in_parts: booleanNullable,
                  order_chapters_by: stringNullable,
                },
              },
            },
            metadata: {
              type: 'object',
              additionalProperties: false,
              properties: {
                openAccess: booleanNullable,
              },
            },
          },
        },
      },
    }
  }
}

module.exports = BookSettingsTemplate
