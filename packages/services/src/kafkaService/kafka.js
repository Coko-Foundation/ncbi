const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
// const BookComponentPreview = require('../bookComponent/bookComponentPreview')

// eslint-disable-next-line import/newline-after-import
;(async () => {
  const kafka = new KafkaRest({
    url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
  })

  // STREAMER FOR CONVERT-WORD_BOOK_CHAPTER_RECEIPT
  const streamConsumerWord = new StreamConsumer(kafka)

  await streamConsumerWord.subscribeConsumer(
    'convert_word_book_chapter_receipt',
  )

  streamConsumerWord.setupStreamToEntity(BookComponentConversion)

  // // STREAMER FOR INGEST_BOOK_CHAPTER_RECEIPT
  // const streamConsumerChapter = new StreamConsumer(kafka)

  // await streamConsumerChapter.subscribeConsumer('ingest_book_chapter_receipt')

  // streamConsumerChapter.setupStreamToEntity(BookComponentPreview)
})()
