/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */
class StreamConsumer {
  constructor(kafkaRest, options = {}) {
    this.options = options
    if (!options.consumerGroup) {
      this.options.consumerGroup = `console-consumer-${Math.round(
        Math.random() * 100000,
      )}`
    }
    this.topic = this.options.topic
    this.kafkaRest = kafkaRest
  }

  subscribeConsumer() {
    this.kafkaRest.consumer(this.options.consumerGroup).join(
      {
        'auto.offset.reset': 'smallest',
        format: 'binary',
      },
      this.consumeFn,
    )
  }

  consumeFn(err, consumerInstance) {
    if (err) throw Error(`Error : ${err}`)

    this.stream = consumerInstance.subscribe(this.topic)

    process.on('SIGINT', () => {
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(this.logShutdown)
    })

    this.stream.on('error', error => {
      console.log(`Consumer instance reported an error: ${error}`)
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(this.logShutdown)
    })
  }

  logShutdown(err) {
    if (err) throw Error(`Error while shutting down: ${err}`)
    console.log('Shutdown cleanly.')
  }

  setupStreamToEntity(Entity) {
    const entity = new Entity()

    console.log(this.stream)
    this.stream.on('data', msgs => {
      for (let i = 0; i < msgs.length; i++) {
        entity.parseMessage(msgs[i].value.toString('utf8'))
        entity.getMessages()
      }
    })

    this.stream.on('end', entity.finished())
  }
}

module.exports = StreamConsumer
