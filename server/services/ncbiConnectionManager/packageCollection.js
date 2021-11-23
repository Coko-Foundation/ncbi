/* eslint-disable no-param-reassign */
/* eslint-disable no-await-in-loop */
const config = require('config')

const {
  NcbiNotificationMessage,
  Errors,
  BookComponent,
} = require('@pubsweet/models')

const PackageFactory = require('./packageFactory')

const FtpAdapter = require('../ftp/ftpAdapter')
const NcbiService = require('./ncbiService')

class PackageCollection {
  static async *sendForConversion(
    packageType,
    files,
    options = {},
    transaction,
  ) {
    const packageInstances = await Promise.all(
      files.map(async file => {
        // eslint-disable-next-line no-return-await
        return await PackageFactory.create(packageType, await file, options)
      }),
    )

    const isApex =
      packageType === 'pdfConversion' ||
      packageType === 'wholeBookPdfConversion'

    // Create FTP Adapter to sent Files
    const ftpAdapter = new FtpAdapter(config, isApex)

    this.service = new NcbiService(ftpAdapter)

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

        const { id } = await BookComponent.query(transaction).findOne({
          alias: packageInstance.bcmsId,
        })

        await Errors.query(transaction)
          .patch({ history: true })
          .where({ bookComponentId: id })

        await NcbiNotificationMessage.query(transaction)
          .patch({
            bcmsId: packageInstance.bcmsId,
            uploaded: true,
          })
          .findOne({
            id: savedJobQueue.id,
          })
      } catch (e) {
        yield { error: `There was an error sending files to ncbi : ${e}` }
      }
    }

    await this.service.close()
  }
}

module.exports = PackageCollection
