/* eslint-disable no-console */
/* eslint-disable no-return-await */
const ftp = require('basic-ftp')
const logger = require('@pubsweet/logger')

class FtpService {
  constructor(connection) {
    this.connection = connection
  }

  async start() {
    this.client = new ftp.Client()
    this.client.ftp.verbose = true
    await this.client.access(this.connection)
    return this.client
  }

  async uploadFile(localPath, remotePath) {
    try {
      return await this.client.uploadFrom(localPath, remotePath)
    } catch (error) {
      logger.error(error)
      return false
    }
  }

  async downloadTo(writeStream, remotePath) {
    try {
      return await this.client.downloadTo(writeStream, remotePath)
    } catch (error) {
      console.log(error)
      return false
    }
  }

  close() {
    this.client.close()
  }
}

module.exports = FtpService
