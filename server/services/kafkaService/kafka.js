const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const BookComponentPreview = require('../bookComponent/bookComponentPreview')

const entity = {
  BookComponentConversion,
  BookComponentPreview,
}

const make = async args => {
  const kafka = new KafkaRest({ url: args[0], version: 2 })
  const streamConsumerWord = new StreamConsumer(kafka)
  await streamConsumerWord.subscribeConsumer(args[1], () => {
    make(args)
  })
  streamConsumerWord.setupStreamToEntity(entity[args[2]])
}

const makeOptions = [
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
  await make(makeOptions[0])
  await make(makeOptions[1])
}

module.exports = connect
