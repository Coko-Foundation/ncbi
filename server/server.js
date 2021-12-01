const {
  app,
  cron,
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const connectKafka = require('./services/kafkaService/kafka')
const { Domain } = require('./services')

connectKafka()

const task = cron.schedule(
  '0 2 * * *',
  async () => {
    logger.info(`Start sending Toc xml to be previewed`)
    const domain = new Domain({})
    await domain.executeCommand('sendTocPMC')
  },
  {
    scheduled: true,
  },
)

task.start()

const checkStatus = cron.schedule(
  '*/5 * * * *',
  async () => {
    logger.info(`Checking for statuses Converting, Loading preview, publishing`)

    const domain = new Domain({})
    await domain.executeCommand('sendTocPMC')
  },
  {
    scheduled: true,
  },
)

checkStatus.start()

module.exports = app
