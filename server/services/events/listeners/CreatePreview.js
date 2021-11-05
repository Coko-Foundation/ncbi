/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const { pubsubManager } = require('pubsweet-server')
const { Chapter } = require('../..')

const { getPubsub } = pubsubManager

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'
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

        const updateBookComponent = await chapter.executeCommand('ingestToPMC')
        const pubsub = await getPubsub()

        pubsub.publish(
          `${CONVERSION_COMPLETED}.${updateBookComponent.bookId}`,
          {
            conversionCompleted: {
              id: updateBookComponent.id,
              title: updateBookComponent.title,
              status: updateBookComponent.status,
              updated: updateBookComponent.updated,
              bookId: updateBookComponent.bookId,
              divisionId: updateBookComponent.divisionId,
              bookComponentVersionId:
                updateBookComponent.bookComponentVersionId,
              componentType: updateBookComponent.componentType,
              metadata: {
                chapter_number: updateBookComponent.metadata.chapter_number,
                filename: updateBookComponent.metadata.filename,
              },
            },
          },
        )
      })
    }
  }
}

module.exports = CreatePreview
