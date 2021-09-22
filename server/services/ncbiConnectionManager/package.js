/* eslint-disable standard/no-callback-literal */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-return-await */
const { Duplex } = require('stream')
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
      [this.id]: options.id || crypto.randomBytes(3).toString('hex'),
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

  zipFile(options = {}) {
    const zipper = new Zip()

    // eslint-disable-next-line guard-for-in
    for (const f in this.files) {
      logger.info(`kafka create Zip File: ${this.files[f].name}`)

      let filename = this.files[f].name

      if (options.structureByCategory) {
        zipper.addFile(`${this.files[f].category}/`, Buffer.from([0x00]))
        filename = `${this.files[f].category}/${filename}`
      }

      zipper.addFile(filename, this.files[f].source)
    }

    const readStream = Duplex()
    readStream.push(Buffer.from(zipper.toBuffer()))
    readStream.push(null)

    return readStream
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

    const readStream = Duplex()
    readStream.push(JSON.stringify(data))
    readStream.push(null)

    return readStream
  }

  setRecipients(value, state = 'success') {
    if (Array.isArray(value)) {
      this.recipients[state] = this.recipients[state].concat(value)
    }

    this.recipients[state].push(value)
  }
}

module.exports = Package
