/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
const omit = require('lodash/omit')

const {
  Book,
  BookComponent,
  BookComponentFile,
  BookComponentVersion,
  Division,
} = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')

class UpdateCommand {
  constructor(data) {
    this.data = omit(data, ['files'])
    this.files = data.files || []
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter Update Command'
  }

  async run() {
    const { status } = await BookComponent.query().findOne({
      id: this.data.id,
    })

    const bookComponent = await BookComponent.query()
      .patch({
        abstract: this.data.abstract,
        componentType: this.data.componentType,
        metadata: this.data.metadata,
        status: status === 'in-review' ? 'in-review' : this.data.status,
        title: this.data.title,
      })
      .findOne({ id: this.data.id })
      .returning('*')

    await this.updateDivision(bookComponent)

    const allFileVersions = Object.values(
      await bookComponent.getLatestBookComponentVersion(),
    )

    // eslint-disable-next-line no-plusplus
    for (let i = 0, len = allFileVersions.length; i < len; i++) {
      this.data.metadata.fileId = allFileVersions[i].metadata.fileId
      this.data.metadata.filename = allFileVersions[i].metadata.filename
      // this.data.status = allFileVersions[i].status
      this.data.versionName = allFileVersions[i].versionName

      await BookComponentVersion.query()
        .patch(omit(this.data, ['componentType', 'parentId', 'id']))
        .findOne({
          id: allFileVersions[i].id,
        })
    }

    const fileStatus = status === 'in-review' ? 'in-review' : this.data.status

    if (this.files.length > 0) {
      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = this.files.length; i < len; i++) {
        await bookComponent.addFile(
          this.files[i],
          this.files[i].category,
          fileStatus,
        )
      }
    }

    // update source files
    try {
      const latestSource = await bookComponent.getLatestBookComponentFiles(
        'source',
      )

      await BookComponentFile.query()
        .patch({ status: fileStatus })
        .where({ id: latestSource.map(ls => ls.id) })
        .debug()
    } catch (e) {
      console.log(e)
    }

    const book = await Book.query().findOne({ id: bookComponent.bookId })
    await book.updateStatus()

    return bookComponent
  }

  // eslint-disable-next-line class-methods-use-this
  async updateDivision(bc) {
    const divisions = await Division.query().where({
      bookId: bc.bookId,
    })

    let division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(bc.componentType),
    )

    if (!division) {
      division = divisions.find(div => div.label === 'body')
    }

    const divisionService = new DivisionService(division)
    await divisionService.addBookComponents([bc])
  }
}

module.exports = UpdateCommand
