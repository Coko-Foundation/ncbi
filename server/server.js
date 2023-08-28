/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const { app, connectToJobQueue } = require('@coko/server')

const PgBoss = require('pg-boss')

const connectKafka = require('./services/kafkaService/kafka')

const ScheduledTaskService = require('./services/scheduledTaskService')

const pgBossService = require('./services/pgBossService/pgBossService')

connectKafka()

// eslint-disable-next-line padding-line-between-statements
;(async () => {
  await pgBossService()
  // Publish jobs with custom onComplete closures
  // eslint-disable-next-line no-plusplus
  //   for (let i = 1; i <= 5; i++) {
  //     const jobData = {
  //       id: i,
  //       //   onComplete: createOnCompleteHandler(i),
  //     }
  // jobQueue.publish('ftp-queue', jobData)
  //     // console.log(`Published job with ID: ${i}`)
  //   }
  // const boss = await connectToJobQueue()
  // const boss = new PgBoss(process.env.DATABASE_URL)
  // boss.on('error', error => console.error(error))
  // await boss.start()
  // const queue = 'some-queue'
  // const jobId = await boss.send(queue, { param1: 'foo' })
  // console.log(`created job in queue ${queue}: ${jobId}`)
  // async function someAsyncJobHandler(job) {
  //   console.log(`job ${job.id} received with data:`)
  //   console.log(JSON.stringify(job.data))
  //   // await doSomethingAsyncWithThis(job.data)
  // }
  // await boss.work(queue, someAsyncJobHandler)
  // async function processJob(job) {
  //   console.log(`Processing job with ID: ${job.data.id}`)
  //   return new Promise(async (resolve, reject) => {
  //     // Simulate some processing time
  //     if (job.data.id === 4) {
  //       reject('Apetixa eimai o 2')
  //       return
  //     }
  //     await new Promise(resolve => setTimeout(resolve, 2000))
  //     console.log(`Job with ID ${job.data.id} processed`)
  //     resolve({ status: 'success' })
  //   })
  // }
  // async function setupJobQueue() {
  //   console.log('Job queue started')
  //   await boss.work('myJobType', {}, processJob)
  //   console.log('Create worker to job type: myJobType')
  // }
  // Function to publish a job and wait for it to finish
  // async function publishAndAwaitJob(jobData) {
  //   return new Promise(async (resolve, reject) => {
  //     const publishedJobId = await boss.send('myJobType', jobData, {
  //       onComplete: true,
  //     })
  //     console.log(publishedJobId)
  //     console.log(`Job with ID ${jobData.id} published`)
  //     let fetchedJob = null
  //     while (
  //       !fetchedJob ||
  //       (fetchedJob[0].data.state !== 'completed' &&
  //         fetchedJob[0].data.state !== 'failed')
  //     ) {
  //       fetchedJob = await boss.fetch('myJobType', 1)
  //       console.log(fetchedJob)
  //       await new Promise(rsv => setTimeout(rsv, 1000)) // Wait before fetching again
  //     }
  //     console.log(fetchedJob)
  //   })
  // }
  // Subscribe to the "completed" event to track job completion
  // Usage
  // async function run() {
  //   await setupJobQueue()
  //   for (let i = 1, len = 5; i <= len; i++) {
  //     const jobData = { id: i }
  //     try {
  //       console.log(jobData, 'start')
  //       await publishAndAwaitJob(jobData)
  //     } catch (e) {
  //       console.log(e)
  //       break
  //     }
  //   }
  // }
  // run().catch(console.error)
})()

// ScheduledTaskService.sendTocXML('0 2 * * *', { scheduled: true })

ScheduledTaskService.forcefailChapters('*/5 * * * *', { scheduled: true })

module.exports = app
