/* eslint-disable no-return-await */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../handleNcbiMessage/bookComponentConversion')
const ChapterXmlConversion = require('../handleNcbiMessage/chapterXmlConversion')
const BookXmlConversion = require('../handleNcbiMessage/bookXmlConversion')
const BookComponentPreview = require('../handleNcbiMessage/bookComponentPreview')
const FtpSubmitPackage = require('../handleNcbiMessage/ftpSubmitPackage')
const ConversionError = require('../handleNcbiMessage/error/ConversionError')
const PreviewError = require('../handleNcbiMessage/error/PreviewError')
const SubmissionError = require('../handleNcbiMessage/error/SubmissionError')

const entity = {
  ChapterXmlConversion,
  BookXmlConversion,
  BookComponentConversion,
  BookComponentPreview,
  FtpSubmitPackage,
}

const errors = {
  ConversionError,
  PreviewError,
  SubmissionError,
}

const REST_PROXY_KAFKA_URL = 'https://test.ncbi.nlm.nih.gov/books/kafka'

const logger = getRawLogger()

const consumerGroup = `console-consumer-${Math.round(Math.random() * 100000)}`

const kafka = new KafkaRest({ url: REST_PROXY_KAFKA_URL, version: 2 })

const streamConsumerWord = new StreamConsumer(kafka, {
  consumerGroup,
})

const make = async args => {
  let restarting = false
  logger.info(`kafka start make with args ${JSON.stringify(args)}`)

  streamConsumerWord.setTopics(args)

  const restart = async () => {
    if (!restarting) {
      restarting = true
      logger.info(`kafka Retry to connect to kafka waiting for 60 sec `)
      streamConsumerWord.clear()

      // eslint-disable-next-line promise/param-names
      await new Promise(r => setTimeout(r, 10000))

      await make(args)
    }
  }

  const job = streamConsumerWord.subscribe()

  let msg = await job.next()

  while (!msg.done) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const topic = await msg.value

      if (topic) {
        logger.info(`kafka setup entity to topic ${topic}`)
        const { route, error } = args.find(arg => arg.topic === topic)

        streamConsumerWord.setupStreamToEntity(
          entity[route],
          topic,
          errors[error],
          route,
          restart,
        )
      }

      // eslint-disable-next-line no-await-in-loop
      msg = await job.next()
    } catch (error) {
      logger.info(`kafka Please wait more time ${error} `)

      // eslint-disable-next-line no-await-in-loop
      // await restart()
    }
  }

  // try {
  //   // eslint-disable-next-line no-plusplus
  //   for (let i = 0; i < args.length; i++) {
  //     if (!streamConsumerWord.stream[args[i].topic]) {
  //       logger.info(`kafka Subscribe topic ${args[i].topic}`)

  //       // eslint-disable-next-line no-await-in-loop
  //       await streamConsumerWord
  //         .subscribeConsumer(args[i].topic)
  //         .then(() => {
  //           logger.info(`kafka setup entity to topic ${args[i].topic}`)

  //           streamConsumerWord.setupStreamToEntity(
  //             entity[args[i].route],
  //             args[i].topic,
  //             errors[args[i].error],
  //             args[i].route,
  //             restart,
  //           )
  //         })
  //         .catch(async () => {
  //           logger.info(`kafka Please wait more time`)
  //           await restart()
  //         })
  //     }
  //   }
  // } catch (error) {
  //   logger.error(`Error: ${error} initialize streams to kafka`)
  //   await restart()
  // }
}

const makeOptions = [
  {
    topic: 'convert_word_book_chapter_receipt',
    route: 'BookComponentConversion',
    error: 'ConversionError',
  },
  {
    topic: 'ingest_book_chapter_receipt',
    route: 'BookComponentPreview',
    error: 'PreviewError',
  },
  {
    topic: 'ingest_book_wholebook_receipt',
    route: 'BookComponentPreview',
    error: 'PreviewError',
  },
  {
    topic: 'submit_package_receipt',
    route: 'FtpSubmitPackage',
    error: 'SubmissionError',
  },
  {
    topic: 'convert_xml_book_chapter_receipt',
    route: 'ChapterXmlConversion',
    error: 'ConversionError',
  },
  {
    topic: 'convert_xml_book_receipt',
    route: 'BookXmlConversion',
    error: 'ConversionError',
  },
]

const connect = async () => {
  await make(makeOptions)
}

module.exports = connect
