/* eslint-disable no-console */
/* eslint-disable no-empty */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */
const NcbiParse = require('../ncbiConnectionManager/ncbiParse')
const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')
const {
  model: NcbiNotificationMessage,
} = require('ncbi-data-model/src/ncbiNotificationMessage')

const PreviewCreate = require('../bookComponent/previewCreate')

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
        (err, consumerInstance) => {
          console.log(err)
          if (err) throw Error(`Error : ${err}`)

          resolve(this.consumeFn(consumerInstance))
        },
      )
    })

    return promise
  }

  consumeFn(consumerInstance) {
    this.stream = consumerInstance.subscribe(this.topic)

    process.on('SIGINT', () => {
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(this.logShutdown)
    })

    this.stream.on('error', error => {
      console.log(this.topic)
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

      const messageProccessed = await entity.handleMessage()

      if (messageProccessed) {
        await NcbiNotificationMessage.query()
          .patch({
            proccessed: true,
          })
          .findOne({
            jobId: messageProccessed.baseModel.jobId,
            proccessed: false,
            uploaded: true,
          })
      }
      const previewCreate = new PreviewCreate(messageProccessed)

      await previewCreate.start()
    })

    this.stream.on('end', props => entity.finished(props))
  }
}

module.exports = StreamConsumer
