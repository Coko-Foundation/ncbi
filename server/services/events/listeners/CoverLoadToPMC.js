/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const File = require('../../../models/file/file')

const PackageCollection = require('../../ncbiConnectionManager/packageCollection')

const logger = getRawLogger()
class CoverLoadToPMC {
  async handle({ cover, domains: [domain] }) {
    if (cover && cover instanceof File) {
      logger.info(`Cover Start loading to PMC with alias ${domain}`)

      await useTransaction(async transaction => {
        const iteration = await PackageCollection.sendForConversion(
          'coverPreview',
          [[cover]],
          {
            domain: `bcms${domain}collect`,
            id: `bcms${domain}collect`,
          },
          transaction,
        )

        let msg = await iteration.next()

        while (!msg.done) {
          const data = msg.value

          data.bcmsId = domain
          // eslint-disable-next-line no-await-in-loop
          msg = await iteration.next()
        }
      })
    }
  }
}

module.exports = CoverLoadToPMC
