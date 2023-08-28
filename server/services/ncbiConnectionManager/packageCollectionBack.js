/* eslint-disable no-param-reassign */
/* eslint-disable no-await-in-loop */
const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()
const fs = require('fs')
const { NcbiNotificationMessage, Errors } = require('@pubsweet/models')

const PackageFactory = require('./packageFactory')

const NcbiService = require('./ncbiService')
const { LockService } = require('../lockService/lockService')

const ContentProccess = require('../ContentProccess')

class PackageCollection {
  static async *sendForConversion(
    packageType,
    files,
    options = {},
    transaction,
  ) {
    await LockService.check()

    const packageInstances = await Promise.all(
      files.map(async file => {
        // eslint-disable-next-line no-return-await
        return await PackageFactory.create(packageType, await file, options)
      }),
    )

    const isApex =
      packageType === 'pdfConversion' ||
      packageType === 'wholeBookPdfConversion'

    this.service = NcbiService.loadFtpAdapter(isApex)

    await this.service.connection()

    // eslint-disable-next-line no-restricted-syntax
    for (const packageInstance of packageInstances) {
      try {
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
        await this.service.send(metadataFile, `${destFolder}.json`)

        const upload = await this.service.send(zippedFile, `${destFolder}.zip`)

        fs.unlinkSync(zippedFile)

        if (upload) {
          yield packageInstance
        }

        await Errors.query(transaction)
          .patch({ history: true })
          .where({ objectId: packageInstance.objectId })

        /** We have normalize only the BookComponent Errors
         *  For that we will use ContentProccess to check the type of the object
         *  and if it is bookComponent then we will update the ErrorSummary
         * */
        const contentProccess = await ContentProccess.findBestContent(
          packageInstance.objectId,
          transaction,
        )

        if (contentProccess.type === 'chapterProccessed') {
          await contentProccess.model.updateErrorSummary(
            packageInstance.objectId,
            transaction,
          )
        }

        await NcbiNotificationMessage.query(transaction)
          .patch({
            objectId: packageInstance.objectId,
            uploaded: true,
          })
          .findOne({
            id: savedJobQueue.id,
          })
      } catch (e) {
        LockService.unlock()
        packageInstance.error = `There was an error sending files to ncbi : ${e}`
        logger.error(packageInstance.error)
        yield packageInstance
      }
    }

    await this.service.close()

    LockService.unlock()
  }
}

module.exports = PackageCollection
