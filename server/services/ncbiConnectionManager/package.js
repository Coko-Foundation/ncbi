/* eslint-disable standard/no-callback-literal */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-return-await */
const { Readable } = require('stream')
const Zip = require('adm-zip')
const crypto = require('crypto')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const USER = 'coko'
const USER_EMAIL = 'jkopanas@gmail.com'

class Package {
  constructor(options = {}) {
    this.data = {
      [this.id]: crypto.randomBytes(3).toString('hex'),
      user_name: USER,
      package: null,
      domain: options.domain || 'cokotestword3',
      recipients: { failure: [USER_EMAIL], success: [USER_EMAIL] },
    }

    this.bookComponentId = null
  }

  // eslint-disable-next-line class-methods-use-this
  get id() {
    return 'job_id'
  }

  zipFile() {
    const zipper = new Zip()

    // eslint-disable-next-line guard-for-in
    for (const f in this.files) {
      logger.kafka(`create Zip File: ${this.files[f].name}`)
      zipper.addFile(this.files[f].name, this.files[f].source)
    }

    return Readable.from(zipper.toBuffer())
  }

  addFiles(files) {
    this.files = files
  }

  metafileJSON(name) {
    const data = {
      ...this.data,
      notification_recipients: this.data.recipients,
      package: `${name}.zip`,
    }

    const metafile = new Readable()
    metafile.push(JSON.stringify(data))
    metafile.push(null)
    return metafile
  }

  setRecipients(value, state = 'success') {
    if (Array.isArray(value)) {
      this.recipients[state] = this.recipients[state].concat(value)
    }

    this.recipients[state].push(value)
  }
}

module.exports = Package
