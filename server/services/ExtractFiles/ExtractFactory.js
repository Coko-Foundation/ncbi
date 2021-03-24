const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const BookComponentConversion = require('../handleNcbiMessage/bookComponentConversion')
const FtpSubmitPackage = require('../handleNcbiMessage/ftpSubmitPackage')
const Submitted = require('./Submitted')
const WordConverted = require('./WordConverted')

class ExtractFactory {
  static create(entity) {
    if (entity instanceof BookComponentConversion) {
      return new WordConverted(entity)
    }

    if (entity instanceof FtpSubmitPackage) {
      return new Submitted(entity)
    }

    logger.kafka(`No Extraction needed`)
    return false
  }
}

module.exports = ExtractFactory
