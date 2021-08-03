/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const { Chapter } = require('../../CommandService/chapterCommands/chapter')

const logger = getRawLogger()
class CreatePreview {
  async handle({ bookComponent, notification, error }) {
    if (!error) {
      useTransaction(async transaction => {
        logger.info(`kafka Start Preview job id: ${notification.data.id}`)

        const chapter = new Chapter({
          bookComponent,
          transaction,
          publishType: 'preview',
        })

        await chapter.executeCommand('ingestToPMC')
      })
    }
  }
}

module.exports = CreatePreview
