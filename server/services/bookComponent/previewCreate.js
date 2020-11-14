/* eslint-disable no-await-in-loop */
const {
  Book,
  BookComponentVersion,
  BookComponent,
} = require('@pubsweet/models')
const ChapterPackage = require('../ncbiConnectionManager/chapterPackage')
const BookMeta = require('../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../xmlBaseModel/xmlFactory')

class PreviewCreate {
  constructor(bookComponent) {
    this.bookComponent = bookComponent
  }

  async start() {
    const fileVersion = await BookComponentVersion.query()
      .findOne({
        bookComponentId: this.bookComponent.bookComponentVersionId,
      })
      .orderByRaw('book_component_version.version_name::int desc')

    fileVersion.files = await new BookComponentVersion(fileVersion).getFiles({
      addSource: true,
    })

    await this.updateStatus(fileVersion)

    const convertedXml = fileVersion.files.find(
      file => file.category === 'converted',
    )

    const book = await Book.query().findOne({
      id: this.bookComponent.bookId,
    })

    const bookMeta = new BookMeta(book)

    const bookMetadata = bookMeta.build()

    const convertedSource = XmlFactory.replaceXmlTags(convertedXml.source, {
      'book-part-wrapper book-meta': bookMetadata,
    })

    const packageFiles = fileVersion.files
      .filter(
        file =>
          file.category === 'image' ||
          file.category === 'converted' ||
          file.category === 'supplementary',
      )
      .map(file => ({
        ...file,
        chapter: fileVersion.metadata.book_component_id,
        source: file.category === 'converted' ? convertedSource : file.source,
        versionName: fileVersion.versionName,
      }))

    const iteration = await ChapterPackage.sendforConversion([packageFiles], {
      domain: book.metadata.book_id,
    })
    let msg = await iteration.next()
    while (!msg.done) {
      const data = msg.value
      data.bookComponentId = this.bookComponent.id
      msg = await iteration.next()
    }
  }

  async updateStatus(latestVersion) {
    await BookComponent.query()
      .patch({ status: 'converting' })
      .findOne({ id: this.bookComponent.id })

    await BookComponentVersion.query()
      .patch({ status: 'converting' })
      .findOne({ id: latestVersion.id })
  }
}

module.exports = PreviewCreate
