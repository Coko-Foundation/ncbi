/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const {
  app,
  cron,
  logger: { getRawLogger },
} = require('@coko/server')

const {
  BookComponent,
  BookComponentFile,
  NcbiNotificationMessage,
} = require('@pubsweet/models')

const logger = getRawLogger()

const connectKafka = require('./services/kafkaService/kafka')
const { Domain } = require('./services')

connectKafka()

const task = cron.schedule(
  '0 2 * * *',
  async () => {
    logger.info(`Start sending Toc xml to be previewed`)
    const domain = new Domain({})
    await domain.executeCommand('sendTocPMC')
  },
  {
    scheduled: true,
  },
)

task.start()

const checkStatus = cron.schedule(
  '*/5 * * * *',
  async () => {
    logger.info(`Checking for statuses Converting, Loading preview, publishing`)

    const ConvertingBookComponents = await BookComponent.query().find({
      status: 'converting',
    })

    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < ConvertingBookComponents.length; i++) {
      let notProcessed = await NcbiNotificationMessage.query().where({
        bookComponentId: ConvertingBookComponents[i].id,
        processed: false,
        uploaded: true,
      })

      const notifications = await NcbiNotificationMessage.query().whereRaw(
        "book_component_id = ? and updated > now() - interval '4 hour' and processed is False and uploaded is True",
        [ConvertingBookComponents[i].id],
      )

      if (notProcessed.length > notifications.length) {
        notProcessed = notProcessed.filter(
          n => !!notifications.find(not => not.id === n.id),
        )
      }

      if (notProcessed.length) {
        await NcbiNotificationMessage.query()
          .patch({ processed: true, timeout: true })
          .whereIn(
            'id',
            notProcessed.map(np => np.id),
          )
      }

      if (notProcessed.length > 0 && notifications.length === 0) {
        await Promise.all(
          notProcessed.map(
            async np =>
              await BookComponent.query()
                .patch({ status: 'failed' })
                .findOne({ id: np.bookComponentId, status: 'converting' }),
          ),
        )

        await Promise.all(
          notProcessed.map(
            async np =>
              await BookComponentFile.query().patch({ status: 'failed' }).find({
                bookComponentId: np.bookComponentId,
                status: 'converting',
              }),
          ),
        )
      }
    }
  },
  {
    scheduled: true,
  },
)

checkStatus.start()

module.exports = app
