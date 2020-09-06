const { Model } = require('objection')
const fs = require('fs')
const path = require('path')
const BaseModel = require('@pubsweet/base-model')

class ActivityLog extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'activityLog'
  }

  static get tableName() {
    return 'activity_log'
  }

  static get relationMappings() {
    // eslint-disable-next-line global-require
    const { model: Book } = require('../book')

    return {
      book: {
        join: {
          from: 'File.bookId',
          to: 'Book.id',
        },
        modelClass: Book,
        relation: Model.BelongsToOneRelation,
      },
    }
  }

  static get schema() {
    return {
      properties: {
        action: {
          minLength: 1,
          type: 'string',
        },
        description: {
          minLength: 1,
          type: 'string',
        },
        objectId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
        tableName: {
          minLength: 1,
          type: 'string',
        },
        userId: {
          format: 'uuid',
          type: ['string', 'null'],
        },
      },
      required: ['name'],
      type: 'object',
    }
  }

  static convertedFiles() {
    const files = []
    fs.readdirSync(
      path.resolve(__dirname, '../../../client/convertedxml'),
    ).forEach(file => {
      files.push(file)
    })
    return files
  }

  static supportedFiles(name = '') {
    const files = []
    fs.readdirSync(
      path.resolve(__dirname, '../../../client/supportxml'),
    ).forEach(file => {
      if (file.includes(name) || name === '') {
        files.push(file)
      }
    })
    return files
  }

  static imageFiles(name = '') {
    const files = []
    fs.readdirSync(path.resolve(__dirname, '../../../client/images')).forEach(
      file => {
        if (file.includes(name) || name === '') {
          files.push(file)
        }
      },
    )
    return files
  }

  static readFile(file, folder) {
    const stats = fs.statSync(
      path.resolve(__dirname, `../../../client/${folder}/${file}`),
    )
    const fileSize = stats.size
    return {
      file: fs.readFileSync(
        path.resolve(__dirname, `../../../client/${folder}/${file}`),
      ),
      fileSize,
    }
  }
}

module.exports = ActivityLog
