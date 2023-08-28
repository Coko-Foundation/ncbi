/* eslint-disable no-param-reassign */
/* eslint-disable no-await-in-loop */
const { NcbiNotificationMessage } = require('@pubsweet/models')

const PackageFactory = require('./packageFactory')
const PgBossService = require('../pgBossService/pgBossService')

class PackageCollection {
  static async sendForConversion(
    packageType,
    file,
    options = {},
    jobsParams,
    transaction,
  ) {
    const boss = await PgBossService.getInstance()
    const { objectId, userId = null, pushToQueue = null } = jobsParams

    const packageInstance = await PackageFactory.create(
      packageType,
      await file,
      options,
    )

    const isApex =
      packageType === 'pdfConversion' ||
      packageType === 'wholeBookPdfConversion'

    const {
      metadataFile,
      zippedFile,
      name,
    } = await packageInstance.buildPackage(transaction)

    const savedJobQueue = await NcbiNotificationMessage.query(
      transaction,
    ).insert({
      jobId: packageInstance.data[packageInstance.id],
      packageType,
      options: JSON.stringify(options),
    })

    const destFolder = `${packageInstance.path()}${name}`

    // eslint-disable-next-line no-return-await
    return await boss.send(
      'ftp-queue',
      {
        isApex,
        action: 'upload',
        pushToQueue,
        objectId,
        userId,
        notificationId: savedJobQueue.id,
        files: [
          { local: metadataFile, remote: `${destFolder}.json` },
          { local: zippedFile, remote: `${destFolder}.zip` },
        ],
      },
      {
        onComplete: true,
      },
    )

    // return new Promise((resolve, reject) => {
    //   boss.onComplete(FtpQueueJob.name(), async job => {
    //     console.log(
    //       '#######',
    //       jobId,
    //       job.data.request,
    //       job.data.state,
    //       '################',
    //     )

    //     if (jobId === job.data.request.id && job.data.state === 'completed') {
    //       // pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
    //       //   uploadConvertFileProgress: {
    //       //     file: dbFileModels[i].name,
    //       //     percentage: 100,
    //       //     status: 'uploaded',
    //       //     total: bookComponents.length,
    //       //   },
    //       // })

    //       // const Command = contentProccess.command

    //       // const content = new Command({
    //       //   id: objectId,
    //       //   // transaction: trx,
    //       //   currentUser: context.user,
    //       // })

    //       // await content.executeCommand('submitComponent')
    //       resolve(true)
    //       return true
    //     }

    //     if (jobId === job.data.request.id && job.data.state === 'failed') {
    //       console.log(reject, 'Job failed')
    //       reject(new Error('it is an error'))
    //       return false
    //     }

    //     return false
    //   })
    // })
  }
}

module.exports = PackageCollection
