/* eslint-disable no-return-await */
const FtpService = require('../ftp/ftpService')

class FtpAdapter {
  constructor(config) {
    this.ftpConn = null
    let conf = config.get('ncbi.ftp')
    if (process.env.NCBI_FTP_HOST) {
      conf = {
        host: process.env.NCBI_FTP_HOST,
        password: process.env.NCBI_FTP_PASSWORD,
        user: process.env.NCBI_FTP_USER,
      }
    }
    this.config = conf
  }

  async connection() {
    this.ftpConn = new FtpService(this.config)
    return this.ftpConn.start()
  }

  async send(localPath, remotePath) {
    return await this.ftpConn.uploadFile(localPath, remotePath)
  }

  async receive(localPath, remotePath) {
    return await this.ftpConn.downloadTo(localPath, remotePath)
  }

  close() {
    this.ftpConn.close()
  }
}
module.exports = FtpAdapter
