/* eslint-disable consistent-return */
/* eslint-disable no-console */
/* eslint-disable no-shadow */
/* eslint-disable no-plusplus */
/* eslint-disable eqeqeq */
/* eslint-disable camelcase */
/**
 * Copyright 2014 Confluent Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
const KafkaRest = require('kafka-rest')
const argv = require('minimist')(process.argv.slice(2))

const api_url = argv.url || 'http://localhost:8082'
const topicName = argv.topic
let consumerGroup = argv.group
const messageLimit = argv['message-limit']
const fromBeginning = argv['from-beginning']
const format = argv.format || 'avro'
const help = argv.help || argv.h

if (
  help ||
  topicName === undefined ||
  (format != 'binary' && format != 'avro')
) {
  console.log(
    'Consumes and prints values of messages from a Kafka topic via the REST proxy API wrapper.',
  )
  console.log(
    'Usage: node console_consumer.js [--url <api-base-url>] --topic <topic> [--group <consumer-group-name>] [--message-limit <num_messages>] [--from-beginning] [--format <avro|binary>]',
  )
  process.exit(help ? 0 : 1)
}

if (consumerGroup === undefined)
  consumerGroup = `console-consumer-${Math.round(Math.random() * 100000)}`

const kafka = new KafkaRest({ url: api_url })
let consumed = 0
const consumerConfig = {
  format,
}
if (fromBeginning) {
  consumerConfig['auto.offset.reset'] = 'smallest'
}

kafka.consumer(consumerGroup).join(consumerConfig, (err, consumer_instance) => {
  if (err)
    return console.log(`Failed to create instance in consumer group: ${err}`)

  console.log(`Consumer instance initialized: ${consumer_instance.toString()}`)
  const stream = consumer_instance.subscribe(topicName)
  stream.on('data', msgs => {
    for (let i = 0; i < msgs.length; i++) {
      if (format == 'binary') {
        // Messages keys (if available) and values are decoded from base64 into Buffers. You'll need to decode based
        // on whatever serialization format you used. By default here, we just try to decode to text.
        console.log(msgs[i].value.toString('utf8'))
        // Also available: msgs[i].key, msgs[i].partition
      } else {
        console.log(JSON.stringify(msgs[i].value))
      }
    }

    consumed += msgs.length
    if (messageLimit !== undefined && consumed >= messageLimit)
      consumer_instance.shutdown(logShutdown)
  })
  stream.on('error', err => {
    console.log(`Consumer instance reported an error: ${err}`)
    console.log('Attempting to shut down consumer instance...')
    consumer_instance.shutdown(logShutdown)
  })
  stream.on('end', () => {
    console.log('Consumer stream closed.')
  })

  // Events are also emitted by the parent consumer_instance, so you can either consume individual streams separately
  // or multiple streams with one callback. Here we'll just demonstrate the 'end' event.
  consumer_instance.on('end', () => {
    console.log('Consumer instance closed.')
  })

  // Also trigger clean shutdown on Ctrl-C
  process.on('SIGINT', () => {
    console.log('Attempting to shut down consumer instance...')
    consumer_instance.shutdown(logShutdown)
  })
})

function logShutdown(err) {
  if (err) console.log(`Error while shutting down: ${err}`)
  else console.log('Shutdown cleanly.')
}
