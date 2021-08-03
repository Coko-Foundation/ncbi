/* eslint-disable no-await-in-loop */
const {
  Book,
  BookComponentFile,
  BookComponent,
  SourceConvertedFile,
} = require('@pubsweet/models')

const PackageCollection = require('../../../ncbiConnectionManager/packageCollection')

const BookMeta = require('../../../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../../../xmlBaseModel/xmlFactory')

class IngestToPMC {
  constructor(data) {
    this.type = data.publishType

    this.bookComponent = data.bookComponent
    this.transaction = data.transaction

    if (data.publishType === 'preview') {
      this.options = {
        release: false,
        target_database: 'prod',
      }
    } else if (data.publishType === 'preview-published') {
      this.options = {
        release: true,
        target_database: 'preview',
      }
    } else if (data.publishType === 'publish') {
      this.options = {
        release: true,
        target_database: 'prod',
      }
    }
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter/Book Ingest Command'
  }

  async run() {
    // eslint-disable-next-line global-require
    const Chapter = require('../chapter')

    const files = await BookComponent.latestComponentFiles(
      this.bookComponent,
      null,
      this.transaction,
    )

    const convertedXml = files.find(file => file.category === 'converted')

    if (!convertedXml) {
      throw Error(
        `There is no Converted File for Loading Preview. BookComponent ${this.bookComponent.id}`,
      )
    }

    const book = await Book.query(this.transaction).findOne({
      id: this.bookComponent.bookId,
    })

    this.convertedSource = this.updateExtractConvertedFile(book, convertedXml)

    const packageFiles = files
      .filter(file => file.category !== 'converted')
      .concat([convertedXml])
      .map(({ file, category, versionName }) => ({
        ...file,
        chapter: this.bookComponent.metadata.book_component_id,
        source: category === 'converted' ? this.convertedSource : file.source,
        versionName,
      }))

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
        this.transaction,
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
        this.transaction,
      )
    }

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      data.bookComponentId = this.bookComponent.id
      // eslint-disable-next-line no-await-in-loop
      msg = await iteration.next()
    }

    if (this.type === 'preview') {
      this.previewStep()
    } else if (this.type === 'publish') {
      const domain = new Chapter({
        id: this.bookComponent.id,
        userId: this.bookComponent.ownerId,
        transaction: this.transaction,
      })

      await domain.executeCommand('publishComponent')
    }
  }

  async previewStep() {
    const sourceFiles = await SourceConvertedFile.query(this.transaction).where(
      {
        convertedId: this.convertedSource.id,
      },
    )

    let filesUpdate = (sourceFiles || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([this.convertedSource.id])

    // Update BookComponent
    await BookComponent.query(this.transaction)
      .patch({ status: 'loading-preview' })
      .findOne({ id: this.bookComponent.id })

    await BookComponentFile.query(this.transaction)
      .patch({ status: 'loading-preview' })
      .whereIn('id', filesUpdate)

    const book = await Book.query(this.transaction).findOne({
      id: this.bookComponent.bookId,
    })

    await book.updateStatus(this.transaction)
  }

  // eslint-disable-next-line class-methods-use-this
  updateExtractConvertedFile(book, convertedXml) {
    const bookMeta = new BookMeta(book)

    const bookMetadata = bookMeta.build()

    let convertedSource = convertedXml.file.source

    if (book.settings.chapterIndependently) {
      convertedSource = XmlFactory.replaceXmlTags(convertedXml.file.source, {
        'book-part-wrapper book-meta': bookMetadata,
      })
    }

    return convertedSource
  }
}

module.exports = IngestToPMC
