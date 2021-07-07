/* eslint-disable no-return-await */
const { BookComponent, BookComponentFile } = require('@pubsweet/models')

const BookComponentStatus = require('./bookComponentStatus')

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

  static async getBookComponent(data) {
    const bookComponent = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(bookComponent)
    return bookService
  }

  static async getParts(data) {
    const bookComponents = await BookComponent.query().where(data)

    return bookComponents.map(bc => new BookComponentService(bc))
  }

  async newPublishedVersion(userId) {
    const bookComponentStatus = await BookComponentStatus.startInstance(
      this.model.id,
    )

    const bookComponent = await bookComponentStatus.setPublishStatus(
      {
        publishedDate: new Date().toISOString(),
        status: 'published',
      },
      userId,
    )

    if (bookComponent) {
      const bookComponentFile = await BookComponentFile.query()
        .select(['*'])
        .distinctOn('parent_id')
        .where({
          bookComponentId: bookComponent.id,
        })
        .orderByRaw('parent_id, created desc')

      await BookComponentFile.query()
        .patch({
          status: 'published',
        })
        .whereIn(
          'id',
          bookComponentFile.map(bcf => bcf.id),
        )
    }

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
      previewer: {
        name: 'Previewer',
      },
    }
  }
}

module.exports = BookComponentService
