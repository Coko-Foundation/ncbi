const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const Submitted = require('./Submitted')
const WordConverted = require('./WordConverted')
const PdfConverted = require('./PdfConverted')

class ExtractFactory {
  static create(entity, trx) {
    if (
      entity.contentProcessing.workflow.constructor.name === 'Xml' ||
      entity.contentProcessing.workflow.constructor.name === 'Word'
    ) {
      const extractFiles = new WordConverted(entity, trx)
      return extractFiles.start()
    }

    // entity.constructor.name === 'PdfConversion'
    if (entity.contentProcessing.workflow.constructor.name === 'Pdf') {
      const extractFiles = new PdfConverted(entity, trx)
      return extractFiles.start()
    }

    if (entity.constructor.name === 'FtpSubmitPackage') {
      const extractFiles = new Submitted(entity, trx)
      return extractFiles.start()
    }

    logger.info(`kafka No Extraction needed`)
    return false
  }
}

module.exports = ExtractFactory
