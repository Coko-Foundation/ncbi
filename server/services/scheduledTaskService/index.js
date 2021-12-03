/* eslint-disable no-await-in-loop */
const {
  cron,
  useTransaction,
  logger: { getRawLogger },
} = require('@coko/server')

const { uniqBy } = require('lodash')

const {
  BookComponent,
  BookComponentFile,
  NcbiNotificationMessage,
} = require('@pubsweet/models')

const { Domain } = require('..')

const logger = getRawLogger()

class ScheduledTaskService {
  static async sendTocXML(crontab, options) {
    const task = cron.schedule(
      crontab,
      async () => {
        logger.info(`Start sending Toc xml to be previewed`)
        const domain = new Domain({})
        await domain.executeCommand('sendTocPMC')
      },
      options,
    )

    task.start()
  }

  static async forcefailChapters(crontab, options) {
    const task = cron.schedule(
      crontab,
      async () => {
        await useTransaction(async trx => {
          logger.info(
            `Checking for statuses Converting, Loading preview, publishing`,
          )

          const stuckBc = await BookComponent.query(trx)
            .orWhere({
              status: 'converting',
            })
            .orWhere({
              status: 'loading-preview',
            })
            .orWhere({
              status: 'publishing',
            })
          // .andWhere({
          //   id: '442c02e7-7889-4fe5-af83-caf9683b2034',
          // })

          logger.info(`stuck bookComponents: ${stuckBc.length}`)

          logger.info(`unique bookComponents: ${uniqBy(stuckBc, 'id').length}`)

          // eslint-disable-next-line no-plusplus
          for (let i = 0; i < stuckBc.length; i++) {
            const { id, status } = stuckBc[i]
            logger.info(`********* Checking BookComponent ${id} **************`)

            const notProcessed = await NcbiNotificationMessage.expiredNotifications(
              id,
              trx,
            )

            if (notProcessed.length) {
              await NcbiNotificationMessage.query(trx)
                .patch({ proccessed: true, timeout: true })
                .whereIn(
                  'id',
                  notProcessed.map(np => np.id),
                )
            }

            const notifications = await NcbiNotificationMessage.activeNotifications(
              id,
              trx,
            )

            logger.info(`Expired Notifications: ${notProcessed.length}`)

            logger.info(`Active Notifications: ${notifications.length}`)

            if (notProcessed.length > 0 && notifications.length === 0) {
              await BookComponent.query(trx)
                .patch({ status: 'failed' })
                .findOne({ id, status })

              await BookComponentFile.query(trx)
                .patch({ status: 'failed' })
                .where({ bookComponentId: id, status })
            }
          }

          throw Error("Don't apply changes")
        })
      },
      options,
    )

    task.start()
  }
}

module.exports = ScheduledTaskService
