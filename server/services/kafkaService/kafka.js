/* eslint-disable no-return-await */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../handleNcbiMessage/bookComponentConversion')
const BookComponentXmlConversion = require('../handleNcbiMessage/bookComponentXmlConversion')
const BookComponentPreview = require('../handleNcbiMessage/bookComponentPreview')
const FtpSubmitPackage = require('../handleNcbiMessage/ftpSubmitPackage')

const entity = {
  BookComponentXmlConversion,
  BookComponentConversion,
  BookComponentPreview,
  FtpSubmitPackage,
}

const logger = getRawLogger()

const make = async args => {
  const kafka = new KafkaRest({ url: args[0], version: 2 })

  const streamConsumerWord = new StreamConsumer(kafka)

  const errorFn = async () => {
    logger.kafka(`Retry to connect to ${args[1]} waiting for 60 sec `)
    // eslint-disable-next-line promise/param-names
    await new Promise(r => setTimeout(r, 60000))
    await make(args)
  }

  try {
    await streamConsumerWord.subscribeConsumer(args[1], errorFn)

    streamConsumerWord.setupStreamToEntity(entity[args[2]])
  } catch (error) {
    console.log('************* CATCH *********************')
    await errorFn()
  }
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
  [
    'https://test.ncbi.nlm.nih.gov/books/kafka',
    'submit_package_receipt',
    'FtpSubmitPackage',
  ],
  [
    'https://test.ncbi.nlm.nih.gov/books/kafka',
    'convert_xml_book_chapter_receipt',
    'BookComponentXmlConversion',
  ],
]

const connect = async () => {
  await make(makeOptions[0])
  await make(makeOptions[1])
  await make(makeOptions[2])
  await make(makeOptions[3])
}

module.exports = connect
