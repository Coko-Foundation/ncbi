/* eslint-disable no-return-await */
const logger = require('@pubsweet/logger')
const fs = require('fs')

class TestFileAdapter {
  constructor() {
    this.client = {
      path: '/cypress/fixtures/conversion/',
    }
  }

  async connection() {
    return this.client
  }

  async send(localPath, remotePath) {
    try {
      return fs.writeFileSync(`${this.client.path}/in/`, remotePath)
    } catch (error) {
      logger.error(error)
      throw error
    }
  }

  async receive(writeStream, remotePath) {
    try {
      // eslint-disable-next-line no-param-reassign
      writeStream = createReadStream(path)
    } catch (error) {
      logger.error(error)
      throw error
    }

    logger.info(`Read file ${remotePath}`)
    return writeStream
  }

  close() {
    this.client = null
  }

  get isClosed() {
    return !!this.client
  }
}
module.exports = TestFileAdapter
