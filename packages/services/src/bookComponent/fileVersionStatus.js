const ValidateStatus = require('./validateStatus')
const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')

const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

const { model: Review } = require('ncbi-data-model/src/review')

const { FILE_VERSION_STATUS } = require('./statusRules')

class FileVersionStatus extends ValidateStatus {
  constructor(props) {
    super(props)
    this.pattern = FILE_VERSION_STATUS
  }

  async setStatus(data, userId) {
    if (await this.validate(data.status, userId)) {
      await BookComponentVersion.query()
        .patch(data)
        .findOne({ id: this.model.id })
    }
  }

  async setPublishStatus(data, userId) {
    await this.setStatus({ ...data, status: 'published' }, userId)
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

    const fileVersionStatus = new FileVersionStatus(bookComponentVersion)
    fileVersionStatus.setBookComponent(bookComponent)
    fileVersionStatus.setReview(review)

    return fileVersionStatus
  }
}

module.exports = FileVersionStatus
