/* eslint-disable no-console */
/* eslint-disable no-restricted-syntax */
const forever = require('forever-monitor')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const argsProcess = [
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
]

for (const args of argsProcess) {
  const child = new forever.Monitor(`${__dirname}/kafka.js`, {
    args,
    silent: false,
  })

  child.on('exit', () => {
    logger.kafka(`kafka consumer restart ${child.times} times but exited`)
  })

  child.on('start', () => {
    logger.kafka(`Forever start script`)
  })

  child.on('restart', () => {
    logger.kafka(`Forever restarting script for ${child.times} time`)
  })

  child.start()
}
