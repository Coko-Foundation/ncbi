const { UserInputError } = require('apollo-server-express')
const { Book } = require('@pubsweet/models')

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
    const book = await Book.query(this.transaction).findOne({
      id: this.data.id,
    })

    const { status, data } = await domainRequest(
      `domains/${book.domainId}`,
      'GET',
    )

    if (status === 200) {
      return {
        ncbiBook: data.body,
        book,
      }
    }

    if (status === 404) {
      throw new UserInputError("Book couldn't be found", data.body)
    }

    if (status === 500) {
      throw new Error('Get ncbi Book Request failed ', data.body)
    }

    return false
  }
}

module.exports = UpdateCommand
