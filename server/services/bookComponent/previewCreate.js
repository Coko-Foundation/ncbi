/* eslint-disable no-await-in-loop */
const {
  Book,
  BookComponentFile,
  BookComponent,
  SourceConvertedFile,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const BookMeta = require('../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../xmlBaseModel/xmlFactory')
const PackageCollection = require('../ncbiConnectionManager/packageCollection')

const logger = getRawLogger()

class PreviewCreate {
  constructor({ bookComponent, publish = 'firstPublish' }, transaction) {
    this.bookComponent = bookComponent
    this.transaction = transaction
    this.setPreviewOptions(publish)
  }

  setPreviewOptions(publishType) {
    if (publishType === 'firstPublish') {
      this.options = {
        release: false,
        target_database: 'dev',
      }
    } else if (publishType === 'rePublish') {
      this.options = {
        release: false,
        target_database: 'dev',
      }
    } else if (publishType === 'finalPublish') {
      this.options = {
        release: true,
        target_database: 'dev',
      }
    }
  }

  async start() {
    const files = await BookComponent.latestComponentFiles(
      this.bookComponent,
      null,
      this.transaction,
    )

    const convertedXml = files.find(file => file.category === 'converted')

    await this.updateStatus(convertedXml)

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

    logger.info(`Sent FileVersion ${this.bookComponent.id} to get the Preview`)

    let iteration = {}

    if (book.settings.chapterIndependently) {
      iteration = await PackageCollection.sendForConversion(
        'preview',
        [packageFiles],
        {
          domain: book.domain,
          versionName: this.bookComponent.versionName,
          ...this.options,
        },
      )
    } else {
      iteration = await PackageCollection.sendForConversion(
        'wholeBookPreview',
        [packageFiles],
        {
          domain: book.domain,
          book,
          ...this.options,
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

  async updateStatus(convertedFile) {
    const sourceFiles = await SourceConvertedFile.query(this.transaction).where(
      {
        convertedId: convertedFile.id,
      },
    )

    let filesUpdate = (sourceFiles || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([convertedFile.id])

    // Update BookComponent
    await BookComponent.query(this.transaction)
      .patch({ status: 'loading-preview' })
      .findOne({ id: this.bookComponent.id })

    await BookComponentFile.query(this.transaction)
      .patch({ status: 'loading-preview' })
      .whereIn('id', filesUpdate)

    const book = await Book.query().findOne({ id: this.bookComponent.bookId })
    await book.updateStatus(this.transaction)
  }
}

module.exports = PreviewCreate
