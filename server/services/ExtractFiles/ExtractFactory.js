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
      entity.constructor.name === 'BookComponentConversion' ||
      entity.constructor.name === 'BookXmlConversion' ||
      entity.constructor.name === 'ChapterXmlConversion'
    ) {
      return new WordConverted(entity, trx)
    }

    if (entity.constructor.name === 'PdfConversion') {
      return new PdfConverted(entity, trx)
    }

    if (entity.constructor.name === 'FtpSubmitPackage') {
      return new Submitted(entity, trx)
    }

    logger.info(`kafka No Extraction needed`)
    return false
  }
}

module.exports = ExtractFactory
