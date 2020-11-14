/* eslint-disable no-return-await */
const { BookComponent } = require('@pubsweet/models')

const BookComponentStatus = require('./bookComponentStatus')
const FileVersionStatus = require('./fileVersionStatus')
const TeamService = require('../team/teamService')

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
    this.defaultTeams = BookComponentService.Teams()
  }

  get model() {
    return this.baseModel
  }

  async save(trx) {
    return await this.baseModel.save(trx)
  }

  async getTeams() {
    this.teams = await TeamService.findByObject({
      object_id: this.baseModel.id,
      object_type: 'bookComponent',
    })
    return this.teams
  }

  static async getBookComponent(data) {
    const bookComponent = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(bookComponent)
    return bookService
  }

  static async getParts(data) {
    const bookComponents = await BookComponent.query().where(data)

    return bookComponents.map(bc => new BookComponentService(bc))
  }

  static async getBookComponentByFilename(data, file) {
    const bookComponents = await BookComponent.query().where(data)

    const bookComponent = (bookComponents || []).find(
      bc =>
        bc.metadata.filename.replace(/\.[^/.]+$/, '') ===
        file.replace(/\.[^/.]+$/, ''),
    )

    if (bookComponent) {
      const bookService = new BookComponentService(bookComponent)
      return bookService
    }
    return null
  }

  async newPublishedVersion(isReplacement, userId) {
    const bookComponentStatus = await BookComponentStatus.startInstance(
      this.model.bookComponentVersionId,
    )
    const bookComponent = await bookComponentStatus.setPublishStatus(
      {
        isReplacement,
        publishedDate: new Date().toISOString(),
        status: 'published',
      },
      userId,
    )

    const fileVersionStatus = await FileVersionStatus.startInstance(
      this.model.bookComponentVersionId,
    )
    fileVersionStatus.setPublishStatus(
      {
        isReplacement,
        publishedDate: new Date().toISOString(),
        status: 'published',
      },
      userId,
    )

    return bookComponent
  }

  static Teams() {
    return {
      author: {
        name: 'Author',
      },
      // copyeditor: {
      //   name: 'Copy Editor',
      // },
      // peerReviewer: {
      //   name: 'Peer Reviewer',
      // },
      Previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = BookComponentService
