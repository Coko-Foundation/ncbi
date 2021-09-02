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
            addBodyToParts: booleanNullable,
            citationStyle: stringNullable,
            // contentType: stringNullable,
            // conversionWorkflow: stringNullable,
            groupChaptersInParts: booleanNullable,
            orderChaptersBy: stringNullable,
            requireApprovalByEditor: booleanNullable,
            requireApprovalByOrgAdmin: booleanNullable,
            requireApprovalByPreviewers: booleanNullable,
            // submissionType: stringNullable,
          },
        },
      },
    }
  }
}

module.exports = BookSettingsTemplate
