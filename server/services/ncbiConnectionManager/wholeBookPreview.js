const moment = require('moment')
const { File } = require('@pubsweet/models')
const Package = require('./package')

const FTP_BOOK_INPUT_PATH = '/ingest/book/'

class WholeBookPreview extends Package {
  constructor(options = {}) {
    super(options)

    this.book = options.book

    this.data = {
      ...this.data,
      release: options.release || false,
      target_database: options.target_database || 'dev',
      thumb: null,
      main_xml: null,
    }
  }

  // eslint-disable-next-line class-methods-use-this
  get id() {
    return 'package_id'
  }

  // eslint-disable-next-line class-methods-use-this
  path() {
    return FTP_BOOK_INPUT_PATH
  }

  async buildPackage(transaction) {
    const file = this.files.find(f => f.category === 'converted')

    this.data.main_xml = file.name

    const cover = await File.query(transaction).findOne({
      id: this.book.fileCover,
    })

    if (cover) this.files.push(cover)

    this.data.thumb = cover ? cover.name : null

    const name = `${this.data.domain}.${this.data[this.id]}.${moment().format(
      'YYYY_MM_DD-hh_mm_ss',
    )}`

    const metadataFile = this.metafileJSON(name)
    const zippedFile = await this.zipFile({ transaction })
    return { metadataFile, name, zippedFile }
  }
}

module.exports = WholeBookPreview
