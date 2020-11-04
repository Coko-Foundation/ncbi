/* eslint-disable no-console */
/* eslint-disable no-empty */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */
const { NcbiNotificationMessage } = require('@pubsweet/models')
const { logger } = require('@coko/server')
const NcbiParse = require('../ncbiConnectionManager/ncbiParse')
const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')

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
            return console.log(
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
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(this.logShutdown)
    })

    this.stream.on('error', error => {
      console.log(`Consumer instance reported an error: ${error}`)
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(this.logShutdown)
      process.exit()
    })
  }

  logShutdown(err) {
    if (err) throw Error(`Error while shutting down: ${err}`)
    console.log('Shutdown cleanly.')
  }

  setupStreamToEntity(Entity) {
    const entity = new Entity()
    this.stream.on('data', async msgs => {
      const notifications = []
      for (let i = 0; i < msgs.length; i++) {
        const data = msgs[i].value.toString('utf8')
        logger.info(`Got Message from ncbi server: ${data}`)

        // Parse Message
        const ncbiParse = new NcbiParse(this.topic)
        const parsed = await ncbiParse.parseMessage(data)

        if (parsed) {
          notifications.push(ncbiParse)
        }
      }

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
              .debug()
          }
        }),
      )
    })

    this.stream.on('end', props => entity.finished(props))
  }
}

module.exports = StreamConsumer
