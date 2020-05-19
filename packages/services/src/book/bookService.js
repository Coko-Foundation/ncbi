/* eslint-disable no-return-await */
// const config = require('config')
const { model: Book } = require('ncbi-data-model/src/book')
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')

const teams = {
  author: {
    name: 'Author',
  },
  copyeditor: {
    name: 'Copy Editor',
  },
  editor: {
    name: 'Editor',
  },
  peerReviewer: {
    name: 'Peer Reviewer',
  },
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
    this.teams = await Team.query().where({
      object_id: this.baseModel.id,
      object_type: this.baseModel.type,
    })
    return this.teams
  }
}

module.exports = BookService
