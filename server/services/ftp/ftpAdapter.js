/* eslint-disable no-return-await */
const ftp = require('basic-ftp')
const logger = require('@pubsweet/logger')

class FtpAdapter {
  constructor(config, isApex = false) {
    this.config = isApex
      ? { ...config.get('apex.ftp') }
      : { ...config.get('ncbi.ftp') }

    if (isApex) {
      if (process.env.APEX_FTP_HOST) {
        this.config.host = process.env.APEX_FTP_HOST

        if (process.env.APEX_FTP_PASSWORD) {
          this.config.password = process.env.APEX_FTP_PASSWORD
        }

        if (process.env.APEX_FTP_USER) {
          this.config.user = process.env.APEX_FTP_USER
        }
      }
    } else if (process.env.NCBI_FTP_HOST) {
      this.config.host = process.env.NCBI_FTP_HOST

      if (process.env.NCBI_FTP_PASSWORD) {
        this.config.password = process.env.NCBI_FTP_PASSWORD
      }

      if (process.env.NCBI_FTP_USER) {
        this.config.user = process.env.NCBI_FTP_USER
      }
    }
  }

  async connection() {
    if (process.env.DISABLE_FTP) {
      return true
    }

    this.client = new ftp.Client(300000)
    this.client.ftp.verbose = true

    try {
      await this.client.access(this.config)
      logger.info('FTP connected')
    } catch (error) {
      logger.error(error)
      throw error
    }

    return this.client
  }

  async send(localPath, remotePath) {
    if (process.env.DISABLE_FTP) {
      return true
    }

    try {
      return await this.client.uploadFrom(localPath, remotePath)
    } catch (error) {
      logger.error(error)
      throw error
    }
  }

  async receive(localPath, remotePath) {
    try {
      logger.info(`Download file ${remotePath}`)
      return await this.client.downloadTo(localPath, remotePath)
    } catch (error) {
      logger.error(error)
      throw error
    }
  }

  close() {
    if (this.client) this.client.close()
    this.client = null
  }

  get isClosed() {
    if (this.client) return this.client.closed
    return true
  }
}
module.exports = FtpAdapter
