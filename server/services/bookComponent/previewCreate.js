/* eslint-disable no-await-in-loop */
const { Book, BookComponentFile, BookComponent } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const BookMeta = require('../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../xmlBaseModel/xmlFactory')
const PackageCollection = require('../ncbiConnectionManager/packageCollection')

const logger = getRawLogger()

class PreviewCreate {
  constructor(bookComponent, transaction) {
    this.bookComponent = bookComponent
    this.transaction = transaction
  }

  async start() {
    const files = await BookComponentFile.query(this.transaction)
      .select(['*'])
      .distinctOn('book_component_files.parent_id')
      .joinEager('file')
      .where({
        bookComponentId: this.bookComponent.id,
      })
      .orderByRaw(
        '"book_component_files"."parent_id" , "book_component_files"."created" desc',
      )

    await this.updateStatus(files)

    const convertedXml = files.find(file => file.category === 'converted')

    if (!convertedXml) {
      throw Error(
        `There is no Converted File for Loading Preview. BookComponent ${this.bookComponent.id}`,
      )
    }

    const book = await Book.query().findOne({
      id: this.bookComponent.bookId,
    })

    const bookMeta = new BookMeta(book)

    const bookMetadata = bookMeta.build()

    logger.info(`Create bookMetadata: ${JSON.stringify(bookMetadata)}`)

    let convertedSource = convertedXml.file.source

    if (book.settings.chapterIndependently) {
      convertedSource = XmlFactory.replaceXmlTags(convertedXml.file.source, {
        'book-part-wrapper book-meta': bookMetadata,
      })
    }

    const packageFiles = files
      .filter(file => file.category !== 'converted')
      .concat([convertedXml])
      .map(({ file, category, versionName }) => ({
        ...file,
        chapter: this.bookComponent.metadata.book_component_id,
        source: category === 'converted' ? convertedSource : file.source,
        versionName,
      }))

    logger.kafka(`Sent FileVersion ${this.bookComponent.id} to get the Preview`)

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

  async updateStatus(files) {
    const status =
      this.bookComponent.status === 'in-review'
        ? 'in-review'
        : 'loading-preview'

    // Update BookComponent
    await BookComponent.query(this.transaction)
      .patch({ status })
      .findOne({ id: this.bookComponent.id })

    await BookComponentFile.query(this.transaction)
      .patch({ status: 'loading-preview' })
      .whereIn(
        'id',
        files.map(f => f.id),
      )

    const book = await Book.query().findOne({ id: this.bookComponent.bookId })
    await book.updateStatus(this.transaction)
  }
}

module.exports = PreviewCreate
