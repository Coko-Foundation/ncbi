const { app, cron } = require('@coko/server')
const connectKafka = require('./services/kafkaService/kafka')
const { Domain } = require('./services')

connectKafka()

const task = cron.schedule(
  '0 2 * * *',
  async () => {
    const domain = new Domain()
    await domain.executeCommand('sendTocPMC')
  },
  {
    scheduled: true,
    timezone: 'America/New_York',
  },
)

task.start()

module.exports = app
