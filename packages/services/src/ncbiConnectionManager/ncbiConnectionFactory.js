const NcbiService = require('./ncbiService')
const StreamService = require('../stream/streamService')
const FtpAdapter = require('./ftpAdapter')
const { Duplex } = require('stream')

const config = require('config')

const FTP_WORD_INPUT_PATH = '/convert/word/in'
// const FTP_CONVERTED_PATH = '/convert/word/out'

class NcbiConnectionFactory {
  static async SendWordFile(sentData, savedName = null, events) {
    let data = sentData
    const name = savedName || `${Date.now()}`
    if (Buffer.isBuffer(sentData)) {
      data = new Duplex()
      data.push(sentData)
      data.push(null)
      data = StreamService.bufferToStream(sentData)
    }

    const ftpAdapter = new FtpAdapter(config)
    const service = new NcbiService(ftpAdapter)
    try {
      await service.connection()
      await service.send(data, `${FTP_WORD_INPUT_PATH}/${name}`)
      events.finish()
      service.close()
    } catch (e) {
      events.finish()
      service.close()
    }
  }
}

module.exports = NcbiConnectionFactory
