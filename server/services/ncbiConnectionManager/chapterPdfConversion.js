const omit = require('lodash/omit')
const moment = require('moment')
const { File } = require('@pubsweet/models')
const WordPackage = require('./wordPackage')
const VendorMeta = require('../xmlBaseModel/vendorMeta')

const FTP_PDF_INPUT_PATH = '/new/testbcms/'

class ChapterPdfConversion extends WordPackage {
  constructor(options = {}) {
    super(options)

    this.data = {
      ...omit(this.data, ['timeout', 'citation_type', 'target_server']),
      chapter: options.chapter, // chapter ID
    }
  }

  async buildPackage() {
    const { id } = this.files.find(f => f.name === 'vendor-meta.xml')

    const { source } = await File.query().findOne({ id })
    const vendorMeta = new VendorMeta(source)

    this.data[this.id] = vendorMeta.jobId

    const name = `${this.data.domain}.${vendorMeta.bcmsId}.${moment().format(
      'YYYY_MM_DD-hh_mm_ss',
    )}`

    const metadataFile = this.metafileJSON(name)
    const zippedFile = this.zipFile({ structureByCategory: true })

    return { metadataFile, name, zippedFile }
  }

  // eslint-disable-next-line class-methods-use-this
  path() {
    return FTP_PDF_INPUT_PATH
  }
}

module.exports = ChapterPdfConversion
