/* eslint-disable no-console */
/* eslint-disable no-unused-vars */
/* eslint-disable no-plusplus */

const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')

// eslint-disable-next-line import/newline-after-import
;(async () => {
  const kafka = new KafkaRest({
    url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
  })
  const streamConsumer = new StreamConsumer(kafka)

  await streamConsumer.subscribeConsumer('convert_word_book_chapter_receipt')

  const entity = streamConsumer.setupStreamToEntity(BookComponentConversion)
})()
