/* eslint-disable no-console */
/* eslint-disable no-restricted-syntax */
const forever = require('forever-monitor')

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
]

for (const args of argsProcess) {
  const child = new forever.Monitor(`${__dirname}/kafka.js`, {
    args,
    max: 5,
    silent: false,
  })

  child.on('exit', () => {
    console.log(`kafka consumer restart ${child.times} times but exited`)
  })

  child.on('start', () => {
    console.log(`Forever start script`)
  })

  child.on('restart', () => {
    console.error(`Forever restarting script for ${child.times} time`)
  })

  child.on('error', error => {
    console.log(error)
  })

  child.start()
}
