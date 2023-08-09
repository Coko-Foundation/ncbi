/* eslint-disable-next-line import/no-extraneous-dependencies */
const { defineConfig } = require('cypress')
const { readFileSync } = require('fs')
const path = require('path')
// eslint-disable-next-line import/no-extraneous-dependencies
require('dotenv').config({ path: path.join(__dirname, './.env') })

const applyDump = require('./scripts/seedDump')

const dumpFile = name => path.join(__dirname, 'cypress', 'dumps', `${name}.sql`)

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      on('task', {
        seed: async name => {
          // eslint-disable-next-line no-console
          console.log(name, 'name')
          // Restore without clear
          return applyDump(readFileSync(dumpFile(name), 'utf-8'), name)
        },
        log(message) {
          // eslint-disable-next-line no-console
          console.log(message)
          return null
        },
      })
    },
    baseUrl: 'http://localhost:3020',
  },
})
