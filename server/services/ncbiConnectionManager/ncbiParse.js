/* eslint-disable no-plusplus */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const pick = require('lodash/pick')
const { NcbiNotificationMessage } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

class NcbiParse {
  constructor(topic) {
    this.data = {}
    this.topic = topic
  }

  async parseMessage(message) {
    try {
      if (message) {
        this.data = pick(JSON.parse(message), [
          'job_id',
          'package_id',
          'status',
          'converted_files',
          'notices',
          'timestamp',
          'url',
        ])

        this.data.status = parseInt(this.data.status, 10)
      }
    } catch (error) {
      logger.kafka(
        `Couldn't Parsed Message ${JSON.stringify(error)} message: ${message}`,
      )

      throw Error(`could not read message ${error}`)
    }

    const notification = await NcbiNotificationMessage.query().findOne({
      job_id: this.data.job_id || this.data.package_id,
      proccessed: false,
      uploaded: true,
    })

    if (notification) {
      // const savedData = JSON.parse(notification.data)

      // if (savedData.job_id === '' || savedData.package_id === '') {
      await this.saveNotification()

      return this.data
      // }
    }

    return false
  }

  async saveNotification() {
    await NcbiNotificationMessage.query()
      .patch({
        data: this.data,
        topic: this.topic,
      })
      .findOne({
        jobId: this.data.job_id || this.data.package_id,
        uploaded: true,
      })
  }

  hasErrors() {
    if (this.data.status !== 0) return true

    if (this.data && this.data.notices) {
      if (this.data.notices.length === 0) {
        return false
      }
    } else {
      return false
    }

    return (
      (this.data.notices || []).findIndex(
        notice => notice.severity.toLowerCase() === 'error',
      ) > -1
    )
  }
}

module.exports = NcbiParse
