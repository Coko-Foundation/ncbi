/* eslint-disable no-return-await */
const ftp = require('basic-ftp')
const { Readable, Writable } = require('stream')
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
    this.client = new ftp.Client()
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
    try {
      return await this.client.uploadFrom(localPath, remotePath)
    } catch (error) {
      logger.error(error)
      throw error
    }
  }

  async receive(remotePath) {
    const read = new Readable()

    // eslint-disable-next-line no-underscore-dangle
    read._read = () => {}

    const zipWrite = new Writable()

    // eslint-disable-next-line no-underscore-dangle
    zipWrite._write = (fileChunk, encoding, callback) => {
      read.push(fileChunk)
      callback()
    }

    try {
      await this.client.downloadTo(zipWrite, remotePath)
      read.push(null)
    } catch (error) {
      logger.error(error)
      throw error
    }

    logger.info(`Download file ${remotePath}`)
    return read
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
