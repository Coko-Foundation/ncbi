const { Model } = require('objection')
const fs = require('fs')
const path = require('path')
const BaseModel = require('@pubsweet/base-model')
const { AjvValidator } = require('objection')

const CLASSES = {
  Buffer,
}

class File extends BaseModel {
  constructor(properties) {
    super(properties)
    this.type = 'file'
  }

  static createValidator() {
    return new AjvValidator({
      onCreateAjv: ajv => {
        ajv.addKeyword('instanceof', {
          compile: schema => data => data instanceof CLASSES[schema],
        })
      },
    })
  }

  static get tableName() {
    return 'files'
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
        category: {
          minLength: 1,
          type: 'string',
        },
        fileSize: {
          exclusiveMinimum: 0,
          type: 'integer',
        },
        mimeType: {
          default: 'application/octet-stream',
          pattern:
            '^(application|audio|font|image|model|multipart|text|video)/[a-z0-9]+([-+.][a-z0-9]+)*$',
          type: 'string',
        },
        name: {
          minLength: 1,
          type: 'string',
        },
        source: { instanceof: 'Buffer' },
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

module.exports = File
