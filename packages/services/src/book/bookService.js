/* eslint-disable no-throw-literal */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
// const config = require('config')
const { model: Book } = require('ncbi-data-model/src/book')
const TeamService = require('../team/teamService')

const teams = {
  author: {
    name: 'Author',
  },
  // copyeditor: {
  //   name: 'Copy Editor',
  // },
  editor: {
    name: 'Editor',
  },
  // peerReviewer: {
  //   name: 'Peer Reviewer',
  // },
  Previewer: {
    name: 'Previewer',
  },
}

class BookService {
  constructor(data) {
    this.baseModel = new Book(data)
    this.defaultTeams = teams
  }

  async save() {
    return await this.baseModel.save()
  }
  get model() {
    return this.baseModel
  }

  async getTeams() {
    this.teams = await TeamService.findByObject({
      object_id: this.baseModel.id,
      object_type: 'book',
    })
    return this.teams
  }

  static async getBook(data) {
    const book = await Book.query().findOne(data)

    const bookService = new BookService(book)
    return bookService
  }
}

module.exports = BookService
