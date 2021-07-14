/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const PreviewCreate = require('../../bookComponent/previewCreate')

const logger = getRawLogger()
class CreatePreview {
  async handle({ bookComponent, notification, error }) {
    if (!error) {
      useTransaction(async trx => {
        logger.info(`kafka Start Preview job id: ${notification.data.id}`)
        const previewCreate = new PreviewCreate({ bookComponent }, trx)
        await previewCreate.start()
        logger.info(`kafka Preview has ended job id: ${notification.data.id}`)
      })
    }
  }
}

module.exports = CreatePreview
