/* eslint-disable consistent-return */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: Division } = require('ncbi-data-model/src/division')
const { model: Book } = require('ncbi-data-model/src/book')

class DivisionService {
  constructor(data) {
    this.baseModel = new Division(data)
  }

  get model() {
    return this.baseModel
  }

  async save(trx) {
    return await this.baseModel.save(trx)
  }

  async addBookComponents(bookComponent) {
    this.baseModel.bookComponents = this.baseModel.bookComponents.concat(
      bookComponent.map(bc => bc.model.id),
    )
    await this.orderDivisionBy()
  }

  async orderDivisionBy(orderBy = null) {
    let order = orderBy
    if (!order) {
      const book = await Book.query().findOne({ id: this.baseModel.bookId })
      order = book.settings.toc.order_chapters_by
    }

    let bookComponents = await BookComponent.query().whereIn(
      'id',
      this.baseModel.bookComponents,
    )
    if (order === 'alphabetical') {
      bookComponents = bookComponents.sort((a, b) => {
        const bandA = a.title.replace(/<[^>]*>?/gm, '').toUpperCase()
        const bandB = b.title.replace(/<[^>]*>?/gm, '').toUpperCase()

        let comparison = 0
        if (bandA > bandB) {
          comparison = 1
        } else if (bandA < bandB) {
          comparison = -1
        }
        return comparison
      })
    } else if (order === 'number') {
      bookComponents = bookComponents.sort((a, b) => {
        if (a.metadata.chapter_number === null) {
          return 1
        }
        if (b.metadata.chapter_number === null) {
          return -1
        }
        return (
          parseInt(a.metadata.chapter_number, 10) -
          parseInt(b.metadata.chapter_number, 10)
        )
      })
    } else if (order === 'created') {
      bookComponents.sort((a, b) => {
        if (a.metadata.date_created === null) {
          return 1
        }
        if (b.metadata.date_created === null) {
          return -1
        }
        return (
          new Date(b.metadata.date_created) - new Date(a.metadata.date_created)
        )
      })
    } else if (order === 'updated') {
      bookComponents.sort((a, b) => {
        if (a.metadata.date_updated === null) {
          return 1
        }
        if (b.metadata.date_updated === null) {
          return -1
        }
        return (
          new Date(b.metadata.date_updated) - new Date(a.metadata.date_updated)
        )
      })
    }

    this.baseModel.bookComponents = bookComponents.map(bc => bc.id)
    return await this.save()
  }

  static async getDivision(data) {
    const division = await Division.query().findOne(data)

    const divisionService = new DivisionService(division)
    return divisionService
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

module.exports = DivisionService
