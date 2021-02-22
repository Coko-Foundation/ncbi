const { app } = require('@coko/server')
const connectKafka = require('./services/kafkaService/kafka')

connectKafka()

module.exports = app
