/* eslint-disable no-return-await */
const { Book, BookComponent } = require('@pubsweet/models')

class BookComponentOrder {
  constructor(entity) {
    this.entity = entity
    this.transaction = entity.transaction || null
  }

  async orderBy(orderBy = null) {
    let order = orderBy

    if (!order) {
      const book = await Book.query(this.transaction).findOne({
        id: this.entity.baseModel.bookId,
      })

      order = (book.settings.toc || {}).order_chapters_by || 'manual'
    }

    let bookComponents = await BookComponent.query(this.transaction).whereIn(
      'id',
      this.entity.baseModel.bookComponents,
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

    return await this.entity.baseModel.constructor
      .query(this.transaction)
      .patch({
        bookComponents: bookComponents.map(bc => bc.id),
      })
      .findOne({ id: this.entity.baseModel.id })
  }
}

module.exports = BookComponentOrder
