/* eslint-disable global-require */
const { FileVersion, SourceConvertedFile, Toc } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const StatusService = require('../../../statusService/statusService')

const logger = getRawLogger()

class UpdateStatus {
  constructor(data) {
    this.toc = data.toc
    this.status = data.status
    this.transaction = data.transaction
    this.currentUser = data.currentUser
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Update Status of Book/Collection and Toc Command'
  }

  async run() {
    const [convertedFile] = await Toc.latestComponentFiles(
      this.toc,
      'converted',
      this.transaction,
    )

    let filesUpdate = []
    let sourceFiles = []

    if (convertedFile) {
      sourceFiles = await SourceConvertedFile.query(this.transaction).where({
        convertedId: convertedFile.id,
      })

      filesUpdate = (sourceFiles || []).map(f => f.sourceId)
    } else {
      sourceFiles = await Toc.latestComponentFiles(
        this.toc,
        'source',
        this.transaction,
      )

      filesUpdate = sourceFiles.map(f => f.id)
    }

    if (convertedFile) {
      filesUpdate = filesUpdate.concat([convertedFile.id])
    }

    if (this.status === 'published') {
      await Toc.query(this.transaction)
        .patch({ publishedDate: new Date().toISOString() })
        .findOne({ id: this.toc.id })
    }

    // Update BookComponent
    const toc = await StatusService.update({
      entity: this.toc,
      status: this.status,
      userId: this.currentUser,
      transaction: this.transaction,
    })

    await FileVersion.query(this.transaction)
      .patch({ status: this.status })
      .whereIn('id', filesUpdate)

    logger.info(
      `Toc ${this.toc.id} has been updated successfully with status: ${this.status}`,
    )

    return toc
  }
}

module.exports = UpdateStatus
