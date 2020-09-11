/* eslint-disable no-console */
/* eslint-disable no-unused-vars */
/* eslint-disable no-plusplus */

const KafkaRest = require('kafka-rest')

console.log('started')
const kafka = new KafkaRest({
  url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
})

// kafka.topics.list((err, topic) => {
//   console.log(err, topic)
//   // topic is a Topic object
// })

kafka.consumer('my-consumer-group-2').join(
  {
    'auto.offset.reset': 'smallest',
    format: 'binary',
  },
  (err, consumerInstance) => {
    console.log(err)
    const stream = consumerInstance.subscribe(
      'convert_word_book_chapter_receipt',
    )
    stream.on('data', msgs => {
      console.log(msgs)
      for (let i = 0; i < msgs.length; i++) {
        console.log(msgs[i].value.toString('utf8'))
      }
    })

    stream.on('error', error => {
      console.log(`Consumer instance reported an error: ${error}`)
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(logShutdown)
    })
    stream.on('end', () => {
      console.log('Consumer stream closed.')
    })

    consumerInstance.on('end', () => {
      console.log('Consumer instance closed.')
    })

    process.on('SIGINT', () => {
      console.log('Attempting to shut down consumer instance...')
      consumerInstance.shutdown(logShutdown)
    })
  },
)

function logShutdown(err) {
  if (err) console.log(`Error while shutting down: ${err}`)
  else console.log('Shutdown cleanly.')
}
