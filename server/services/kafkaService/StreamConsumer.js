/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const { ActivityLog, Events } = require('@pubsweet/models')

const NcbiParse = require('../handleNcbiMessage/ncbiParse')
const ExtractFactory = require('../ExtractFiles/ExtractFactory')

// const notify = require('../notify')

const logger = getRawLogger()
class StreamConsumer {
  constructor(kafkaRest, options = {}) {
    this.options = options
    this.consumerInstance = {}
    this.stream = {}

    if (!options.consumerGroup) {
      this.options.consumerGroup = `console-consumer-${Math.round(
        Math.random() * 100000,
      )}`
    }

    this.kafkaRest = kafkaRest
  }

  setTopics(topics) {
    this.options.topics = topics
  }

  *subscribe() {
    // eslint-disable-next-line no-restricted-syntax
    for (let i = 0; i < this.options.topics.length; i++) {
      const { topic } = this.options.topics[i]

      if (this.stream[topic]) yield Promise.resolve(false)

      yield new Promise((resolve, reject) => {
        this.kafkaRest.consumer(this.options.consumerGroup).join(
          {
            format: 'binary',
          },
          // eslint-disable-next-line consistent-return
          async (err, consumerInstance) => {
            if (err) {
              logger.info(
                `kafka Failed to create instance in consumer group : ${err}`,
              )

              reject(err)
            }

            if (consumerInstance) {
              this.consumerInstance[topic] = consumerInstance

              this.stream[topic] = await this.consumerInstance[
                topic
              ].subscription({
                topics: [topic],
              })

              resolve(topic)
            }
          },
        )
      })
    }
  }

  subscribeConsumer(topic) {
    const promise = new Promise((resolve, reject) => {
      this.kafkaRest.consumer(this.options.consumerGroup).join(
        {
          format: 'binary',
        },
        // eslint-disable-next-line consistent-return
        async (err, consumerInstance) => {
          if (err) {
            logger.info(
              `kafka Failed to create instance in consumer group : ${err}`,
            )

            reject(err)
          }

          if (consumerInstance) {
            this.consumerInstance[topic] = consumerInstance
            resolve(await this.consumeFn(topic))
          }
        },
      )
    })

    return promise
  }

  async consumeFn(topic) {
    this.stream[topic] = await this.consumerInstance[topic].subscription({
      topics: [topic],
    })

    logger.info(
      `kafka Connected ${this.options.consumerGroup} with topic: ${topic}`,
    )

    return this.stream[topic]
  }

  logShutdown(err) {
    if (err) {
      logger.error(`Error while shutting down: ${err}`)
    } else {
      logger.info(`kafka Shutdown cleanly.`)
    }
  }

  clear() {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < this.options.topics.length; i++) {
      this.stream[this.options.topics[i].topic] = null

      // const consumerInstance = Object.keys(this.consumerInstance)

      // consumerInstance.forEach(instance => {
      //   // this.consumerInstance[instance].shutdown(this.logShutdown)
      //   this.consumerInstance[instance] = null
      // })
    }
  }

  setupStreamToEntity(Entity, topic, Error, route, restart) {
    this.stream[topic].on('data', async msgs => {
      const entity = new Entity()

      for (let i = 0; i < msgs.length; i++) {
        const data = msgs[i].value.toString('utf8')

        const activitylog = new ActivityLog({
          data,
          action: `incoming_${topic}`,
          tableName: 'ncbi_notification_messages',
        })

        const savedActivity = await activitylog.save()

        logger.info(
          `kafka Got Message from ncbi server topic: ${topic} data: ${data}`,
        )

        // Parse Message
        const ncbiParse = new NcbiParse(topic)

        const notification = await ncbiParse.parseMessage(data)

        if (await entity.validateMessage(notification)) {
          entity.setNotification(ncbiParse)

          await ActivityLog.query()
            .patch({
              objectId: notification.id,
            })
            .findOne({
              id: savedActivity.id,
            })

          const eventData = await useTransaction(async trx => {
            entity.setTransaction(trx)
            logger.info(`kafka Start extract files of notification`)

            const extractFiles = ExtractFactory.create(entity, trx)

            if (extractFiles) {
              await extractFiles.start()
              entity.setExtract(extractFiles)
            }

            const result = await entity.handleMessage()

            const errors = new Error(entity)
            await errors.handleError()

            await entity.messageProcessed()

            return result
          })

          Events.notify(`${route}End`, eventData)
        }
      }
    })

    this.stream[topic].on('error', async err => {
      logger.info(`kafka Consumer instance reported an error ${topic}: ${err}`)

      logger.info(`kafka Attempting to shut down consumer instance...`)

      const consumerInstance = Object.keys(this.consumerInstance)

      consumerInstance.forEach(instance => {
        this.consumerInstance[instance].shutdown(this.logShutdown)
      })

      await restart()
    })
  }
}

module.exports = StreamConsumer
