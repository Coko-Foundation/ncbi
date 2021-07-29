const { model: BookComponent } = require('../../models/bookComponent')

class BookStatus {
  constructor(entity, transaction) {
    this.entity = entity
    this.transaction = transaction
  }

  async calculateStatus() {
    let status = null

    const bookComponents = await BookComponent.query(this.transaction).where({
      bookId: this.entity.id,
      parentId: null,
    })

    const sameStatus = bookComponents.every(
      bc => bc.status === bookComponents[0].status,
    )

    if (this.entity.settings.chapterIndependently) {
      status = sameStatus ? bookComponents[0].status : 'in-production'
    } else if (this.entity.status !== bookComponents[0].status) {
      status = bookComponents[0].status
    }

    return status
  }
}

module.exports = BookStatus
