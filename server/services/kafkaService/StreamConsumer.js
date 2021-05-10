/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
} = require('@coko/server')

const { ActivityLog } = require('@pubsweet/models')

const NcbiParse = require('../handleNcbiMessage/ncbiParse')
const ExtractFactory = require('../ExtractFiles/ExtractFactory')

const logger = getRawLogger()
class StreamConsumer {
  constructor(kafkaRest, options = {}) {
    this.options = options

    if (!options.consumerGroup) {
      this.options.consumerGroup = `console-consumer-${Math.round(
        Math.random() * 100000,
      )}`
    }

    this.kafkaRest = kafkaRest
  }

  subscribeConsumer(topic, errorFn) {
    this.topic = topic

    const promise = new Promise((resolve, reject) => {
      this.kafkaRest.consumer(this.options.consumerGroup).join(
        {
          format: 'binary',
        },
        // eslint-disable-next-line consistent-return
        async (err, consumerInstance) => {
          if (err) {
            logger.kafka(
              `Failed to create instance in consumer group ${this.topic}: ${err}`,
            )

            reject(err)
          }

          if (consumerInstance) {
            resolve(await this.consumeFn(consumerInstance, errorFn))
          }
        },
      )
    })

    return promise
  }

  async consumeFn(consumerInstance, errorFn) {
    this.stream = await consumerInstance.subscription({
      topics: [this.topic],
    })

    process.on('SIGINT', () => {
      logger.kafka(`Attempting to shut down consumer instance...`)
      consumerInstance.shutdown(this.logShutdown)
    })

    this.stream.on('error', error => {
      logger.kafka(
        `Consumer instance reported an error ${this.topic}: ${error}`,
      )

      logger.kafka(`Attempting to shut down consumer instance...`)
      consumerInstance.shutdown(this.logShutdown)
      errorFn()
    })

    logger.kafka(`Connected ${this.options.consumerGroup}-${this.topic}`)
  }

  logShutdown(err) {
    if (err) throw Error(`Error while shutting down: ${err}`)
    logger.kafka('Shutdown cleanly.')
  }

  setupStreamToEntity(Entity) {
    this.stream.on('data', async msgs => {
      const entity = new Entity()

      for (let i = 0; i < msgs.length; i++) {
        const data = msgs[i].value.toString('utf8')

        const activitylog = new ActivityLog({
          data,
          action: `incoming_${this.topic}`,
          tableName: 'ncbi_notification_messages',
        })

        const savedActivity = await activitylog.save()

        logger.kafka(
          `Got Message from ncbi server topic: ${this.topic} data: ${data}`,
        )

        // Parse Message
        const ncbiParse = new NcbiParse(this.topic)

        const notification = await ncbiParse.parseMessage(data)

        if (await entity.validateMessage(notification)) {
          if (notification) {
            await ActivityLog.query()
              .patch({
                objectId: notification.id,
              })
              .findOne({
                id: savedActivity.id,
              })
          }

          entity.setNotifications(ncbiParse)
        }
      }

      logger.kafka(`Start extract files of notification`)

      const extractFiles = ExtractFactory.create(entity)

      if (extractFiles) {
        await extractFiles.start()
        entity.setExtract(extractFiles)
      }

      await entity.handleMessage()

      await entity.messageProcessed()
    })
  }
}

module.exports = StreamConsumer
