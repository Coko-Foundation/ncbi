const { UserInputError } = require('apollo-server-express')

const { domainRequest } = require('../../../axiosService')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain GetDetails Command'
  }

  constructor(data) {
    this.data = data
    this.transaction = data.transaction
  }

  async run() {
    const model = await this.data.Model.query(this.transaction).findOne({
      id: this.data.id,
    })

    const { status, data } = await domainRequest(
      `domains/${model.domainId}`,
      'GET',
    )

    if (status === 200) {
      return {
        domain: data.body,
        model,
      }
    }

    if (status === 404) {
      throw new UserInputError("Domain couldn't be found", data.body)
    }

    if (status === 500) {
      throw new Error('Get ncbi Domain Request failed ', data.body)
    }

    return false
  }
}

module.exports = UpdateCommand
