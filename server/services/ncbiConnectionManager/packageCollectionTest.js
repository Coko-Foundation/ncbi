/* eslint-disable no-param-reassign */
/* eslint-disable no-await-in-loop */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const NcbiService = require('./ncbiService')
const { LockService } = require('../lockService/lockService')

function getRandomFileName() {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, '')
  const random = `${Math.random()}`.substring(2, 8)
  return timestamp + random
}

class PackageCollection {
  static async *sendForConversion(files) {
    await LockService.check()

    this.service = NcbiService.loadFtpAdapter()

    await this.service.connection()

    // eslint-disable-next-line no-restricted-syntax
    for (const packageInstance of files) {
      try {
        const upload = await this.service.send(
          packageInstance,
          `${getRandomFileName()}`,
        )

        if (upload) {
          yield packageInstance
        }
      } catch (e) {
        // LockService.unlock()
        // packageInstance.error = `There was an error sending files to ncbi : ${e}`
        logger.error(e)
        yield packageInstance
      }
    }

    await this.service.close()

    LockService.unlock()
  }
}

module.exports = PackageCollection
