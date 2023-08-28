const {
  connectToJobQueue,
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const FtpQueueJob = require('./ftpQueueJob')
const SubmitQueueJob = require('./submitQueueJob')

module.exports = async () => {
  const jobQueue = await connectToJobQueue()
  logger.info(`pg boss has been connected`)

  // jobQueue.onComplete(FtpQueueJob.name(), job => {
  //   FtpQueueJob.
  // })

  await jobQueue.subscribe(FtpQueueJob.name(), async data => {
    const ftpQueue = FtpQueueJob.getInstance()
    await ftpQueue.handle(data)
  })

  logger.info(`${FtpQueueJob.name()} queue is subscribed`)

  await jobQueue.subscribe(SubmitQueueJob.name(), async data => {
    const submitQueue = SubmitQueueJob.getInstance()
    await submitQueue.handle(data)
  })

  logger.info(`${SubmitQueueJob.name()} queue is subscribed`)

  return jobQueue
}
