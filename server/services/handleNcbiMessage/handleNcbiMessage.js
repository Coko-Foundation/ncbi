/* eslint-disable no-return-await */
const { NcbiNotificationMessage } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const BookPart = require('../xmlBaseModel/bookPart')

const logger = getRawLogger()

class HandleNcbiMessage {
  constructor() {
    this.remotePath = ''
    this.notifications = []
  }

  setNotifications(notification) {
    this.notifications.push(notification)
  }

  setExtract(extract) {
    this.extract = extract
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage(notification) {
    if (!notification) return false
    return await NcbiNotificationMessage.query().findOne({
      jobId: notification.data.id,
      proccessed: false,
      uploaded: true,
    })
  }

  async messageProcessed() {
    return await Promise.all(
      this.notifications.map(async notification => {
        await NcbiNotificationMessage.query()
          .patch({
            proccessed: true,
          })
          .findOne({
            jobId: notification.data.id,
            proccessed: false,
            uploaded: true,
          })
      }),
    )
  }

  async extractDatafromConvertedFile(val) {
    let parsedData = null

    try {
      const { source } = this.extract.filesCategory[val.data.id].convertedFile
      parsedData = new BookPart(source.toString())

      logger.kafka(
        `Parsed Message ${JSON.stringify(parsedData)} job id: ${val.data.id}`,
      )
    } catch (e) {
      logger.error(` ${e} job id: ${val.data.id}`)
      parsedData = null
    }

    return parsedData
  }

  async transformFiles(id, ownerId = null) {
    let files = []

    if (this.extract.filesCategory[id].convertedFile) {
      files.push({
        ...this.extract.filesCategory[id].convertedFile,
        bookComponentVersionId: null,
        category: 'converted',
        ownerId,
      })
    }

    files = files.concat(
      (this.extract.filesCategory[id].source || []).map(source => ({
        ...source,
        bookComponentVersionId: null,
        category: 'source',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].pdf || []).map(pdf => ({
        ...pdf,
        bookComponentVersionId: null,
        category: 'pdf',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].support || []).map(support => ({
        ...support,
        bookComponentVersionId: null,
        category: 'support',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].image || []).map(image => ({
        ...image,
        bookComponentVersionId: null,
        category: 'image',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].cover || []).map(cover => ({
        ...cover,
        bookComponentVersionId: null,
        category: 'cover',
        ownerId,
      })),
    )

    return files
  }
}

module.exports = HandleNcbiMessage
