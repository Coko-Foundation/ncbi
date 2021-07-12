const config = require('config')
const NcbiService = require('./ncbiService')
const FtpAdapter = require('../ftp/ftpAdapter')
const FileAdapter = require('../file/fileAdapter')

class NcbiConnectionService {
  static create() {
    const adapter =
      process.env.NODE_ENV === 'test'
        ? new FileAdapter(config)
        : new FtpAdapter(config)

    return new NcbiService(adapter)
  }
}

module.exports = NcbiConnectionService
