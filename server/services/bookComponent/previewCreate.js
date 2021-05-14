/* eslint-disable no-await-in-loop */
const {
  Book,
  BookComponentVersion,
  BookComponentFile,
  BookComponent,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const BookMeta = require('../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../xmlBaseModel/xmlFactory')
const PackageCollection = require('../ncbiConnectionManager/packageCollection')

const logger = getRawLogger()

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

    await this.updateStatus(fileVersion)

    const files = await BookComponentFile.query()
      .joinEager('file')
      .where(builder => {
        return builder
          .where({
            bookComponentVersionId: fileVersion.id,
          })
          .whereIn('book_component_files.category', [
            'image',
            'converted',
            'supplement',
          ])
      })
      .orWhere({ bookComponentId: this.bookComponent.id })

    const convertedXml = files.find(file => file.category === 'converted')

    const book = await Book.query().findOne({
      id: this.bookComponent.bookId,
    })

    const bookMeta = new BookMeta(book)

    const bookMetadata = bookMeta.build()

    logger.info(`Create bookMetadata: ${JSON.stringify(bookMetadata)}`)

    logger.kafka(`Build and replace xml file for FileVersion ${fileVersion.id}`)

    let convertedSource = convertedXml.file.source

    if (book.settings.chapterIndependently) {
      convertedSource = XmlFactory.replaceXmlTags(convertedXml.file.source, {
        'book-part-wrapper book-meta': bookMetadata,
      })
    }

    const packageFiles = files
      .filter(file => file.category !== 'converted')
      .concat([convertedXml])
      .map(({ file }) => ({
        ...file,
        chapter: fileVersion.metadata.book_component_id,
        source: file.category === 'converted' ? convertedSource : file.source,
        versionName: fileVersion.versionName,
      }))

    logger.kafka(`Sent FileVersion ${fileVersion.id} to get the Preview`)

    let iteration = {}

    if (book.settings.chapterIndependently) {
      iteration = await PackageCollection.sendForConversion(
        'preview',
        [packageFiles],
        {
          domain: book.domain,
          versionName: this.bookComponent.versionName,
        },
      )
    } else {
      iteration = await PackageCollection.sendForConversion(
        'wholeBookPreview',
        [packageFiles],
        {
          domain: book.domain,
          book,
        },
      )
    }

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      data.bookComponentId = this.bookComponent.id
      msg = await iteration.next()
    }
  }

  async updateStatus(latestVersion) {
    const status =
      this.bookComponent.status === 'in-review'
        ? 'in-review'
        : 'loading-preview'

    await BookComponent.query()
      .patch({ status })
      .findOne({ id: this.bookComponent.id })

    await BookComponentVersion.query()
      .patch({ status: 'loading-preview' })
      .findOne({ id: latestVersion.id })
  }
}

module.exports = PreviewCreate
