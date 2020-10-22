/* eslint-disable no-return-await */
class NcbiService {
  constructor(ncbiInterface) {
    this.ncbiInterface = ncbiInterface
  }

  async send(data = null, to = null) {
    return await this.ncbiInterface.send(data, to)
  }

  async receive(local, remote) {
    await this.ncbiInterface.receive(local, remote)
  }

  async connection() {
    return await this.ncbiInterface.connection()
  }

  close() {
    this.ncbiInterface.close()
  }
}

module.exports = NcbiService
