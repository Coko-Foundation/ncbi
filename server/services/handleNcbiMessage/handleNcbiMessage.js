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

  setFiles(files) {
    this.files = files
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
      const { source } = this.files[val.data.id].convertedFile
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
}

module.exports = HandleNcbiMessage
