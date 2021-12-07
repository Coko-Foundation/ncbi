/* eslint-disable no-await-in-loop */
const {
  cron,
  useTransaction,
  logger: { getRawLogger },
} = require('@coko/server')

const { uniqBy } = require('lodash')

const {
  Book,
  BookComponent,
  BookComponentFile,
  Errors,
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

          logger.info(`stuck bookComponents: ${stuckBc.length}`)

          logger.info(`unique bookComponents: ${uniqBy(stuckBc, 'id').length}`)

          // eslint-disable-next-line no-plusplus
          for (let i = 0; i < stuckBc.length; i++) {
            const { id, status, bookId } = stuckBc[i]
            logger.info(`********* Checking BookComponent ${id} **************`)

            const hasNotfications = await NcbiNotificationMessage.query(
              trx,
            ).findOne({ bookComponentId: id })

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

              await Errors.query(trx).insert(
                notProcessed.map(({ jobId, bookComponentId }) => ({
                  assignee: 'publisher',
                  severity: 'error',
                  message:
                    'The process failed because it took too long. Please try again or contact an NCBI System Admin.',
                  noticeTypeName: 'Failed: Timeout',
                  errorType: 'failed',
                  errorCategory: 'Timeout',
                  bookComponentId,
                  jobId,
                })),
              )
            }

            const notifications = await NcbiNotificationMessage.activeNotifications(
              id,
              trx,
            )

            logger.info(`Expired Notifications: ${notProcessed.length}`)

            logger.info(`Active Notifications: ${notifications.length}`)

            if (
              (notProcessed.length > 0 && notifications.length === 0) ||
              !hasNotfications
            ) {
              await BookComponent.query(trx)
                .patch({
                  status: status === 'publishing' ? 'publish-failed' : 'failed',
                })
                .findOne({ id, status })

              await BookComponentFile.query(trx)
                .patch({
                  status: status === 'publishing' ? 'publish-failed' : 'failed',
                })
                .where({ bookComponentId: id, status })

              const book = await Book.query(trx).findOne({
                id: bookId,
              })

              await book.updateStatus(trx)
            }
          }
        })
      },
      options,
    )

    task.start()
  }
}

module.exports = ScheduledTaskService
