/* eslint-disable no-console */
// ***********************************************************
// This example plugins/index.js can be used to load plugins
//
// You can change the location of this file or turn off loading
// the plugins file with the 'pluginsFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/plugins-guide
// ***********************************************************

// This function is called when a project is opened or re-opened (e.g. due to
// the project's config changing)

module.exports = (on, config) => {
  // `on` is used to hook into various events Cypress emits
  // `config` is the resolved Cypress config
  on('task', {
    async NCBI_Kafka_Mock_Convert_Word_Book_Chapter({ jobId, convertedFiles }) {
      console.log('NCBI_Kafka_Mock starting')
      console.log(` JobId ${jobId} and ConvertedFiles ${convertedFiles} `)

      // eslint-disable-next-line global-require
      const KafkaRest = require('kafka-rest')

      const kafka = new KafkaRest({
        url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
      })

      const msg = `{"job_id": "${jobId}", "status": 0, "timestamp": "3021-07-14 21:33:47", "converted_files": "${convertedFiles}", "notices": []} `

      kafka
        .topic('convert_word_book_chapter_receipt')
        // eslint-disable-next-line func-names
        .produce({ partition: 0, value: msg }, function (err, res) {
          console.log(err)
          console.log(res)
        })

      return null
    },
    async NCBI_Kafka_Mock_Ingest_Book_Chapter({ packageId, url }) {
      console.log('NCBI_Kafka_Mock starting')
      console.log(` packageId ${packageId} and url ${url} `)

      // eslint-disable-next-line global-require
      const KafkaRest = require('kafka-rest')

      const kafka = new KafkaRest({
        url: 'https://test.ncbi.nlm.nih.gov/books/kafka',
      })

      const msg = `{"package_id": "${packageId}", "status": 0, "timestamp": "3021-07-14 23:27:23", "url": "${url}", "notices": [{"id": 2952249, "assignee": "PMC", "error_type": "PDF link", "notice_type_name": "pdflink WARN_IO_ERROR", "message": "skipping processing ... &#39;merge/final/pdf&#39; is not available.<br>", "is_cleared": false, "sd_reason": null, "severity": "warning"}]}
      `

      kafka
        .topic('ingest_book_chapter_receipt')
        // eslint-disable-next-line func-names
        .produce({ partition: 0, value: msg }, function (err, res) {
          console.log(err)
          console.log(res)
        })

      return null
    },
  })
}
