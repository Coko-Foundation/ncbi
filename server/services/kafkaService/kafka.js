const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const BookComponentPreview = require('../bookComponent/bookComponentPreview')

const entity = {
  BookComponentConversion,
  BookComponentPreview,
}
// eslint-disable-next-line import/newline-after-import
;(async args => {
  const kafka = new KafkaRest({ url: args[0], version: 2 })

  const streamConsumerWord = new StreamConsumer(kafka)

  await streamConsumerWord.subscribeConsumer(args[1])

  streamConsumerWord.setupStreamToEntity(entity[args[2]])
})(process.argv.slice(2))
