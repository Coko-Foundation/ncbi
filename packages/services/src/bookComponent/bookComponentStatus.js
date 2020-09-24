/* eslint-disable no-return-await */
const ValidateStatus = require('./validateStatus')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')

const { model: Review } = require('ncbi-data-model/src/review')

const { BOOK_COMPONENT_STATUS } = require('./statusRules')

class BookComponentStatus extends ValidateStatus {
  constructor(props) {
    super(props)
    this.pattern = BOOK_COMPONENT_STATUS
  }

  async setStatus(data, userId) {
    if (await this.validate(data.status, userId)) {
      return await BookComponent.query()
        .patch(data)
        .findOne({ id: this.bookComponent.id })
        .returning('*')
    }
    return false
  }

  async setPublishStatus(data, userId) {
    return await this.setStatus({ ...data, status: 'published' }, userId)
  }

  static async startInstance(bookComponentVersionId) {
    const bookComponent = await BookComponent.query().findOne({
      bookComponentVersionId,
    })

    const bookComponentVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: bookComponentVersionId,
      })
      .orderBy('versionName', 'desc')

    const review = await Review.query().where({
      bookComponentVersionId,
      fileVersionId: bookComponentVersion.id,
    })

    const bookComponentStatus = new BookComponentStatus(bookComponent)
    bookComponentStatus.setBookComponent(bookComponent)
    bookComponentStatus.setReview(review)

    return bookComponentStatus
  }
}

module.exports = BookComponentStatus
