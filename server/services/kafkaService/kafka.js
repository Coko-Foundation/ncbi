const {
  logger: { getRawLogger },
} = require('@coko/server')

const KafkaRest = require('kafka-rest')
const StreamConsumer = require('./StreamConsumer')
const BookComponentConversion = require('../handleNcbiMessage/bookComponentConversion')
const ChapterXmlConversion = require('../handleNcbiMessage/chapterXmlConversion')
const PdfConversion = require('../handleNcbiMessage/PdfConversion')
const CoverPreview = require('../handleNcbiMessage/coverPreview')
const BookXmlConversion = require('../handleNcbiMessage/bookXmlConversion')
const BookComponentPreview = require('../handleNcbiMessage/bookComponentPreview')
const FtpSubmitPackage = require('../handleNcbiMessage/ftpSubmitPackage')
const ConversionError = require('../handleNcbiMessage/error/ConversionError')
const PreviewError = require('../handleNcbiMessage/error/PreviewError')
const SubmissionError = require('../handleNcbiMessage/error/SubmissionError')
const TocError = require('../handleNcbiMessage/error/TocError')
const TocPreview = require('../handleNcbiMessage/tocPreview')

const entity = {
  ChapterXmlConversion,
  BookXmlConversion,
  BookComponentConversion,
  BookComponentPreview,
  FtpSubmitPackage,
  PdfConversion,
  CoverPreview,
  TocPreview,
}

const errors = {
  ConversionError,
  PreviewError,
  SubmissionError,
  TocError,
}

const REST_PROXY_KAFKA_URL = 'https://test.ncbi.nlm.nih.gov/books/kafka'
const RESTART_MILLISECONDS = 80000

const logger = getRawLogger()

let restartTimes = 0

const make = async args => {
  let restarting = false

  logger.info(
    `start Connecting to Kafka ${restartTimes} times with args ${JSON.stringify(
      args,
    )}`,
  )

  let streamConsumerWord = null

  try {
    const kafka = new KafkaRest({ url: REST_PROXY_KAFKA_URL, version: 2 })
    streamConsumerWord = new StreamConsumer(kafka, { topics: args })
  } catch (e) {
    // eslint-disable-next-line promise/param-names
    await new Promise(r => setTimeout(r, RESTART_MILLISECONDS))
    await make(args)
  }

  const restart = async () => {
    if (!restarting) {
      restartTimes += 1
      restarting = true

      logger.info(
        `kafka Retry to connect to kafka waiting for ${
          RESTART_MILLISECONDS / 1000
        } sec `,
      )

      // eslint-disable-next-line promise/param-names
      await new Promise(r => setTimeout(r, RESTART_MILLISECONDS))

      const returnStream = await streamConsumerWord.clear(args)

      logger.info(`returned from Clearing stream ${returnStream}`)
      logger.info(`kafka Start retrying to connect after waiting time`)
      await make(args)
    }

    return false
  }

  try {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < args.length; i++) {
      logger.info(`kafka Subscribe topic ${args[i].topic}`)

      if (!streamConsumerWord.stream[args[i].topic]) {
        // eslint-disable-next-line no-await-in-loop
        try {
          // eslint-disable-next-line no-await-in-loop
          await streamConsumerWord.subscribeConsumer(args[i].topic)

          logger.info(
            `kafka setup entity to topic ${args[i].topic}-${streamConsumerWord.options.consumerGroup}`,
          )

          logger.debug(
            `Class Instantiation ${args[i].route} - ${entity[args[i].route]}`,
          )

          streamConsumerWord.setupStreamToEntity(
            args[i].route ? entity[args[i].route] : null,
            args[i].conditionalRoute ? args[i].conditionalRoute : null,
            args[i].topic,
            args[i].error ? errors[args[i].error] : null,
            args[i].conditionalError ? args[i].conditionalError : null,
            args[i].route,
            restart,
          )
        } catch (error) {
          logger.error(`kafka Please wait more time an error occurred ${error}`)
          // eslint-disable-next-line no-await-in-loop
          await restart()
          // dont keep running this loop after we return from restart!
          // [ since we are already running the loop inside the new restart call ]
          break
        }
      } else {
        logger.info('There is an active stream already')
      }
    }
  } catch (error) {
    logger.error(`Error: ${error} during try catch`)
    await restart()
  }
}

const makeOptions = [
  {
    topic: 'convert_word_book_chapter_receipt',
    route: 'BookComponentConversion',
    error: 'ConversionError',
  },
  {
    topic: 'ingest_book_chapter_receipt',
    route: null,
    conditionalRoute: data =>
      data.packageType === 'tocPreview'
        ? new TocPreview()
        : new BookComponentPreview(),
    error: null,
    conditionalError: (data, ent) =>
      data.packageType === 'tocPreview'
        ? new TocError(ent)
        : new PreviewError(ent),
  },
  {
    topic: 'ingest_book_wholebook_receipt',
    route: null,
    conditionalRoute: data =>
      data.packageType === 'tocPreview'
        ? new TocPreview()
        : new BookComponentPreview(),
    error: null,
    conditionalError: (data, ent) =>
      data.packageType === 'tocPreview'
        ? new TocError(ent)
        : new PreviewError(ent),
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
  {
    topic: 'submit_apex_package_receipt',
    route: 'PdfConversion',
    error: 'ConversionError',
  },
  {
    topic: 'cover_receipt',
    route: 'CoverPreview',
    error: 'PreviewError',
  },
]

const connect = async () => {
  await make(makeOptions)
}

module.exports = connect
