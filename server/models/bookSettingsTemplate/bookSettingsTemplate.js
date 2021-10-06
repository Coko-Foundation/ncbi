const BaseModel = require('@pubsweet/base-model')

const {
  boolean,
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
            approvalOrgAdminEditor: boolean,
            approvalPreviewer: booleanNullable,
            citationType: string,
            toc: {
              add_body_to_parts: boolean,
              group_chapters_in_parts: boolean,
              order_chapters_by: stringNullable,
            },
          },
        },
      },
    }
  }
}

module.exports = BookSettingsTemplate
