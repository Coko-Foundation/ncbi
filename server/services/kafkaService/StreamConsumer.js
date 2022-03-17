/* eslint-disable no-await-in-loop */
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
let instance = null
const logger = getRawLogger()
class StreamConsumer {
  constructor(kafkaRest, options = {}) {
    this.options = options
    this.consumerInstance = {}
    this.stream = {}

    this.kafkaRest = kafkaRest

    if (!instance) {
      instance = this
    }

    // instance.options.consumerGroup = `console-consumer-${Math.round(
    //   Math.random() * 100000,
    // )}`

    instance.options.consumerGroup = `console-consumer-${process.env.KAFKA_CONSUMER_GROUP}`

    return instance
  }

  subscribeConsumer(topic) {
    const promise = new Promise((resolve, reject) => {
      this.kafkaRest
        .consumer(this.options.consumerGroup)
        .join(
          {
            id: `bcms-${topic}`,
            format: 'binary',
            'auto.offset.reset': 'earliest',
            'auto.commit.enable': 'true',
          },
          // eslint-disable-next-line consistent-return
          async (err, consumerInstance) => {
            if (err) {
              logger.error(
                `kafka Failed to create instance in consumer group : ${err}`,
              )

              reject(err)
            }

            if (consumerInstance) {
              this.consumerInstance[topic] = consumerInstance

              consumerInstance
                .subscription({
                  topics: [topic],
                })
                .then(stream => {
                  logger.info(
                    `kafka Connected ${this.options.consumerGroup} with topic: ${topic}`,
                  )

                  this.stream[topic] = stream
                  resolve(stream)
                })
                .catch(error => reject(error))
            }
          },
        )
        .catch(error => {
          logger.error(`caught error on consumer.join ${error}`)
          reject(error)
        })
    })

    return promise
  }

  clear(args) {
    return new Promise(resolve => {
      let clearCounts = 0

      for (let i = 0; i < args.length; i++) {
        const arg = args && args[i]
        const topic = arg && arg.topic

        logger.info(`kafka clear stream topics ${topic}`)

        if (!this.consumerInstance || !this.consumerInstance[topic]) {
          logger.info(`kafka: No ${topic} in consumer instance. Skipping.`)
          resolve(false)
        }

        this.stream[topic] = null

        // eslint-disable-next-line no-loop-func
        this.consumerInstance[topic].shutdown(() => {
          clearCounts += 1

          if (clearCounts === args.length) {
            resolve('resolved from callback')
          }
        })
      }

      setTimeout(() => {
        resolve('resolved from timeout')
      }, 10000)
    })
  }

  logShutdown(err) {
    if (err) {
      logger.error(`Error while shutting down: ${err}`)
    } else {
      logger.info(`kafka Shutdown cleanly.`)
    }
  }

  setupStreamToEntity(
    Entity,
    conditionalRoute,
    topic,
    Errors,
    conditionalError,
    route,
    restart,
  ) {
    this.stream[topic].on('data', async msgs => {
      for (let i = 0; i < msgs.length; i++) {
        const data = (msgs[i].value || '').toString('utf8')

        const activitylog = new ActivityLog({
          data,
          action: `incoming_${topic}`,
          tableName: 'ncbi_notification_messages',
        })

        const savedActivity = await activitylog.save()

        logger.info(`Incoming msg from ncbi topic: ${topic} data: ${data}`)

        // Parse Message
        try {
          const ncbiParse = new NcbiParse(topic)

          const notification = await ncbiParse.parseMessage(data)

          let entity = null

          try {
            entity =
              Entity === null && conditionalRoute != null
                ? conditionalRoute(notification)
                : new Entity()
          } catch (e) {
            logger.error(`Entity is not a Class ${topic} data: ${data}`)
          }

          if (notification && (await entity.validateMessage(notification))) {
            entity.setNotification(ncbiParse)

            await ActivityLog.query()
              .patch({
                objectId: notification.id,
              })
              .findOne({
                id: savedActivity.id,
              })

            let eventData = {}

            try {
              // eslint-disable-next-line no-loop-func
              eventData = await useTransaction(async trx => {
                entity.setTransaction(trx)
                logger.info(`kafka Start extract files of notification`)

                const extractFiles = ExtractFactory.create(entity, trx)

                if (extractFiles) {
                  await extractFiles.start()
                  entity.setExtract(extractFiles)
                }

                logger.info(`Extracting files finished successfully`)

                const result = await entity.handleMessage()

                const errors =
                  Errors === null && conditionalError != null
                    ? conditionalError(notification, entity)
                    : new Errors(entity)

                await errors.handleError()

                await entity.messageProcessed()

                return result
              })
            } catch (e) {
              logger.error(` HandleMessage Error ${e}`)
              return false
            }

            if (route) {
              Events.notify(`${route}End`, eventData)
            }
          }
        } catch (e) {
          logger.error(e)
        }
      }

      return false
    })

    // eslint-disable-next-line handle-callback-err
    this.stream[topic].on('error', async err => {
      logger.error(`There was an error at the stream ${err}`)
      await restart()
    })
  }
}

module.exports = StreamConsumer
