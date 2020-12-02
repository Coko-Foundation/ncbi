/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */
const { NcbiNotificationMessage } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const NcbiParse = require('../ncbiConnectionManager/ncbiParse')
const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')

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

  subscribeConsumer(topic) {
    this.topic = topic

    const promise = new Promise((resolve, reject) => {
      this.kafkaRest.consumer(this.options.consumerGroup).join(
        {
          format: 'binary',
        },
        // eslint-disable-next-line consistent-return
        async (err, consumerInstance) => {
          if (err)
            return logger.kafka(
              `Failed to create instance in consumer group: ${err}`,
            )

          resolve(await this.consumeFn(consumerInstance))
        },
      )
    })

    return promise
  }

  async consumeFn(consumerInstance) {
    this.stream = await consumerInstance.subscription({
      topics: [this.topic],
    })

    process.on('SIGINT', () => {
      logger.kafka(`Attempting to shut down consumer instance...`)
      consumerInstance.shutdown(this.logShutdown)
    })

    this.stream.on('error', error => {
      logger.kafka(`Consumer instance reported an error: ${error}`)
      logger.kafka(`Attempting to shut down consumer instance...`)
      consumerInstance.shutdown(this.logShutdown)
      process.exit()
    })

    logger.kafka(`Connected ${this.options.consumerGroup}`)
  }

  logShutdown(err) {
    if (err) throw Error(`Error while shutting down: ${err}`)
    logger.kafka('Shutdown cleanly.')
  }

  setupStreamToEntity(Entity) {
    const entity = new Entity()
    this.stream.on('data', async msgs => {
      const notifications = []

      for (let i = 0; i < msgs.length; i++) {
        process.stdout.write('\x07')
        const data = msgs[i].value.toString('utf8')
        logger.kafka(
          `Got Message from ncbi server topic: ${this.topic} data: ${data}`,
        )

        // Parse Message
        const ncbiParse = new NcbiParse(this.topic)
        const parsed = await ncbiParse.parseMessage(data)

        if (parsed) {
          if (parsed.status > 0) {
            logger.kafka(`There was an error during ncbi conversion`)
          }

          notifications.push(ncbiParse)
        }
      }

      logger.kafka(`Start extract files of notification`)

      const extractFiles = new ExtractFiles(notifications)
      entity.setFiles(await extractFiles.start())
      entity.setNotifications(notifications)

      const messagesProccessed = await entity.handleMessage()

      await Promise.all(
        messagesProccessed.map(async message => {
          if (message.bookComponent) {
            await NcbiNotificationMessage.query()
              .patch({
                proccessed: true,
              })
              .findOne({
                jobId: message.jobId,
                proccessed: false,
                uploaded: true,
              })
          }
        }),
      )
    })

    this.stream.on('end', props => entity.finished(props))
  }
}

module.exports = StreamConsumer
