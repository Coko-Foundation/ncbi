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
      console.log(e)
      parsedData = null
    }

    return parsedData
  }

  async transformFiles(id, ownerId = null) {
    await this.extract.categorizeFiles(id)
    let files = []

    if (this.extract.filesCategory[id].convertedFile) {
      files.push({
        bookComponentId: null,
        category: 'converted',
        fileId: this.extract.filesCategory[id].convertedFile.id,
        ownerId,
      })
    }

    if (this.extract.filesCategory[id].source) {
      files.push({
        bookComponentId: null,
        category: 'source',
        fileId: this.extract.filesCategory[id].source.id,
        ownerId,
      })
    }

    files = files.concat(
      (this.extract.filesCategory[id].pdf || []).map(pdf => ({
        bookComponentId: null,
        category: pdf.category,
        fileId: pdf.id,
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].support || []).map(support => ({
        bookComponentId: null,
        category: support.category,
        fileId: support.id,
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].image || []).map(image => ({
        bookComponentId: null,
        category: image.category,
        fileId: image.id,
        ownerId,
      })),
    )

    return files
  }
}

module.exports = HandleNcbiMessage
