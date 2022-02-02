/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
/* eslint-disable block-scoped-var */
/* eslint-disable no-continue */
/* eslint-disable no-console */
/* eslint-disable func-names */
/* eslint-disable vars-on-top */
/* eslint-disable no-var */
/* eslint-disable eqeqeq */
/* eslint-disable no-plusplus */
/* eslint-disable camelcase */
/* eslint-disable prefer-rest-params */
/* eslint-disable consistent-return */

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

const { ActivityLog } = require('@pubsweet/models')
const readline = require('readline')

const KafkaRest = require('kafka-rest')
const async = require('async')
const argv = require('minimist')(process.argv.slice(2))

function firstDefined() {
  for (let i = 0; i < arguments.length; i++)
    if (arguments[i] !== undefined) return arguments[i]
}

const api_url = argv.url || 'https://test.ncbi.nlm.nih.gov/books/kafka'

const message_id = argv.message

const topicName = firstDefined(
  argv.topic,
  argv._.length > 0 ? argv._[0] : undefined,
)

const partitionId = firstDefined(
  argv.partition || 0,
  argv._.length > 1 ? argv._[1] : undefined,
)

const format = argv.format || 'binary'
const valueSchemaStr = argv['value-schema']
const help = argv.help || argv.h

if (help) {
  console.log(
    'Produces value-only messages to a Kafka topic or partition via the REST proxy API wrapper.',
  )

  console.log(
    'Usage: node console_producer.js [--url <api-base-url>] --topic <topic> [--partition <partition>] [--format <avro|binary>] [--value-schema <schema>]',
  )

  process.exit(help ? 0 : 1)
}

if (format != 'binary' && format != 'avro') {
  console.log(`Invalid format: ${format}`)
  process.exit(1)
}

if (format == 'binary' && valueSchemaStr) {
  console.log('Value schema is not valid for binary format.')
  process.exit(1)
} else if (format == 'avro' && !valueSchemaStr) {
  console.log('Producing Avro messages requires a schema.')
  process.exit(1)
}

async function start(data) {
  const valueSchema = new KafkaRest.AvroSchema(valueSchemaStr)

  const kafka = new KafkaRest({ url: api_url })

  let target = kafka.topic(data.topicName)
  if (partitionId) target = target.partition(partitionId)

  // Handles reading raw stdin
  let finishedStdin = false

  function produceFromInput(cb) {
    console.log(
      'Ready to write messages. Enter one per line. EOF ends production and exits.',
    )

    let outstanding = ''

    const endInput = function () {
      finishedStdin = true
      // Make sure the last line gets processed even if it was only terminated by EOF
      if (outstanding.length > 0 && outstanding[outstanding.length - 1] != '\n')
        outstanding += '\n'
      outstanding = processInput(outstanding, cb)
      // Since there may not have been outstanding work, we need to check immediately if it's safe to exit.
      checkSendingComplete(cb)
    }

    const input = process.stdin
    input.setEncoding('utf8')

    const rl = readline.createInterface({
      input,
      output: process.stdout,
      prompt: 'prompt> ',
    })

    rl.prompt()

    rl.on('line', chunk => {
      if (finishedStdin) return
      if (chunk == null) return
      outstanding += chunk
      outstanding = processInput(outstanding, cb)
    }).on('close', endInput)

    rl.write(`${JSON.stringify(data)}\n`)

    input.pause()
    endInput()

    process.on('SIGINT', function () {
      // Make sure stdin won't continue reading and keep the process running
      stdin.pause()
      endInput()
    })

    // console.log(`${JSON.stringify(data)}\n`)
  }

  let num_messages = 0
  let num_bytes = 0

  // Splits input by lines into individual messages and passes them to the producer. Tracks stats to print at exit.
  function processInput(buffer, cb) {
    if (buffer.length == 0) return buffer
    const split_char = '\n'
    const lines = buffer.split(split_char)
    // If there are any line splits, the below logic always works, but if there are none we need to detect this and skip
    // any processing.
    if (lines[0].length == buffer.length) return buffer

    // Note last item is ignored since it is the remainder (or empty)
    for (let i = 0; i < lines.length - 1; i++) {
      const line = lines[i]

      if (format == 'binary') {
        target.produce(line, handleProduceResponse.bind(undefined, cb))
      } else if (format == 'avro') {
        // Avro data should be passed in its JSON-serialized form
        try {
          var avro = JSON.parse(line)
        } catch (e) {
          console.log(`Couldn't parse '${line}' as JSON`)
          continue
        }

        target.produce(
          valueSchema,
          avro,
          handleProduceResponse.bind(undefined, cb),
        )
      }

      // OR with key or partition:
      // target.produce({'partition': 0, 'value': line}, handleProduceResponse.bind(undefined, cb));
      // target.produce({'key': 'console', 'value': line}, handleProduceResponse.bind(undefined, cb));
      num_messages += 1
      num_bytes += line.length
    }

    return lines[lines.length - 1]
  }

  let num_responses = 0
  let num_messages_acked = 0

  // Handles produce responses
  function handleProduceResponse(cb, err, res) {
    num_responses += 1

    if (err) {
      console.log(`Error producing message: ${err}`)
    } else {
      num_messages_acked += 1
    }

    // We can only indicate were done if stdin was closed and we have no outstanding messages.
    checkSendingComplete(cb)
  }

  function checkSendingComplete(cb) {
    if (finishedStdin && num_responses == num_messages) cb()
  }

  function reportStats(done) {
    console.log(
      `Finished sending ${num_messages} messages with a total of ${num_bytes} bytes.`,
    )

    done()
  }

  async.series([produceFromInput, reportStats])
}

// eslint-disable-next-line padding-line-between-statements
;(async () => {
  const res = await ActivityLog.query()
    .findOne({ id: message_id })
    .throwIfNotFound()

  const data = JSON.parse(res.data)
  data.topicName = topicName || res.action.replace('incoming_', '')

  if (!res.objectId) {
    await ActivityLog.query().where({ id: message_id }).del()
  }

  await start(data)
})()
