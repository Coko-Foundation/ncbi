const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const BookComponentPreview = require('../bookComponent/bookComponentPreview')

const entity = {
  BookComponentConversion,
  BookComponentPreview,
}
// eslint-disable-next-line import/newline-after-import
// ;(async args => {
//   console.log(args)
//   const kafka = new KafkaRest({ url: args[0], version: 2 })

//   const streamConsumerWord = new StreamConsumer(kafka)

//   await streamConsumerWord.subscribeConsumer(args[1])

//   streamConsumerWord.setupStreamToEntity(entity[args[2]])
// })(process.argv.slice(2))

const make = async args => {
  // console.log('make', args)
  const kafka = new KafkaRest({ url: args[0], version: 2 })

  const streamConsumerWord = new StreamConsumer(kafka)

  await streamConsumerWord.subscribeConsumer(args[1])

  // console.log(entity[args[2]])

  streamConsumerWord.setupStreamToEntity(entity[args[2]])
}

const args = [
  [
    'https://test.ncbi.nlm.nih.gov/books/kafka',
    'convert_word_book_chapter_receipt',
    'BookComponentConversion',
  ],
  [
    'https://test.ncbi.nlm.nih.gov/books/kafka',
    'ingest_book_chapter_receipt',
    'BookComponentPreview',
  ],
]

const connect = async () => {
  await make(args[0])
  await make(args[1])
}

// connect()

module.exports = connect
