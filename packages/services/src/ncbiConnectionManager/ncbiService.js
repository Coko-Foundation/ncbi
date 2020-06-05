/* eslint-disable no-return-await */
class NcbiService {
  constructor(ncbiInterface) {
    this.ncbiInterface = ncbiInterface
  }

  async send(data = null, to = null) {
    return await this.ncbiInterface.send(data, to)
  }

  receive() {
    return this.ncbiInterface.receive()
  }

  async connection() {
    await this.ncbiInterface.connection()
  }

  close() {
    this.ncbiInterface.close()
  }
}

module.exports = NcbiService
