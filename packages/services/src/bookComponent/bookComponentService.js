/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')

class BookComponentService {
  constructor(data) {
    this.baseModel = new BookComponent(data)
  }

  get model() {
    return this.baseModel
  }

  static async createNewVersion(data, bookComponent) {
    const { id } = bookComponent.model

    /* Move previous Version */
    const modelBookComponentVersion = new BookComponentVersion(
      bookComponent.model,
    )
    modelBookComponentVersion.bookComponentId = id
    modelBookComponentVersion.type = 'bookComponentVersion'
    delete modelBookComponentVersion.updated
    delete modelBookComponentVersion.created

    await modelBookComponentVersion.save()

    /* Update version to latest */
    const versionName = (
      (Number.parseInt(bookComponent.model.versionName, 10) || 0) + 1
    ).toString()
    bookComponent.baseModel = Object.assign(bookComponent.model, data, {
      versionName,
    })
    await bookComponent.baseModel.save()

    return bookComponent.baseModel
  }

  static async getBookComponent(data) {
    const book = await BookComponent.query().findOne(data)

    const bookService = new BookComponentService(book)
    return bookService
  }
}

module.exports = BookComponentService
