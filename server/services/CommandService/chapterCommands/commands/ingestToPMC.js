/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */

const cheerio = require('cheerio')

const {
  Book,
  BookComponentFile,
  BookComponent,
  SourceConvertedFile,
} = require('@pubsweet/models')

const PackageCollection = require('../../../ncbiConnectionManager/packageCollection')

const BookMeta = require('../../../xmlBaseModel/builder/bookMeta')
const XmlFactory = require('../../../xmlBaseModel/xmlFactory')

const FileService = require('../../../file/fileService')
const StatusService = require('../../../statusService/statusService')

class IngestToPMC {
  constructor(data) {
    this.type = data.publishType

    this.bookComponent = data.bookComponent
    this.transaction = data.transaction

    // Check issue https://gitlab.coko.foundation/ncbi/ncbi/-/issues/435
    // For database selection and release flag
    if (data.publishType === 'preview') {
      this.options = {
        release: false,
        target_database: 'prod',
      }
    } else if (data.publishType === 'preview-published') {
      this.options = {
        release: false,
        target_database: 'preview',
      }
    } else if (data.publishType === 'publish') {
      this.options = {
        release: true,
        target_database: 'prod',
      }
    }

    this.currentUser = data.currentUser || data.bookComponent.ownerId
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Chapter/Book Ingest To PMC Command'
  }

  async run() {
    const files = await BookComponent.latestComponentFiles(
      this.bookComponent,
      null,
      this.transaction,
    )

    this.convertedXml = files.find(file => file.category === 'converted')

    if (!this.convertedXml) {
      throw Error(
        `There is no Converted File for Loading Preview. BookComponent ${this.bookComponent.id}`,
      )
    }

    const book = await Book.query(this.transaction).findOne({
      id: this.bookComponent.bookId,
    })

    const bookWithAppliedValues = await book.getBookWithAppliedCollectionValues()

    if (book.settings.chapterIndependently) {
      await this.updateExtractConvertedFile(bookWithAppliedValues)
    }

    const packageFiles = files
      .filter(
        file => file.category !== 'converted' && file.category !== 'review',
      )
      .concat([this.convertedXml])
      .map(({ file, category, versionName }) => ({
        ...file,
        chapter: this.bookComponent.metadata.book_component_id,
        versionName,
      }))

    let iteration = {}

    if (book.settings.chapterIndependently) {
      iteration = await PackageCollection.sendForConversion(
        'preview',
        [packageFiles],
        {
          domain: book.domain,
          book: bookWithAppliedValues,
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
          book: bookWithAppliedValues,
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

    if (this.type === 'preview' || this.type === 'preview-published') {
      const result = await this.updateStatus('loading-preview')
      return result
    }

    return this.bookComponent
  }

  async updateStatus(status) {
    const sourceFiles = await SourceConvertedFile.query(this.transaction).where(
      {
        convertedId: this.convertedXml.id,
      },
    )

    let filesUpdate = (sourceFiles || []).map(f => f.sourceId)

    filesUpdate = filesUpdate.concat([this.convertedXml.id])

    // Update BookComponent
    const bookComponent = await BookComponent.query(this.transaction).findOne({
      id: this.bookComponent.id,
    })

    await StatusService.update({
      entity: bookComponent,
      status,
      userId: this.currentUser,
      transaction: this.transaction,
    })

    await BookComponentFile.query(this.transaction)
      .patch({ status })
      .whereIn('id', filesUpdate)

    const book = await Book.query(this.transaction).findOne({
      id: this.bookComponent.bookId,
    })

    await book.updateStatus(this.transaction)

    return await BookComponent.query(this.transaction).findOne({
      id: this.bookComponent.id,
    })
  }

  // eslint-disable-next-line class-methods-use-this
  createBookMeta(book) {
    // We are building XML for a BITS.dtd (book) XML, not a Collection (bookCollection.dtd) XML
    const bookMeta = new BookMeta(book, { isCollection: false })

    return bookMeta.build()
  }

  // eslint-disable-next-line class-methods-use-this
  async createCollectionMeta(book) {
    const content = await XmlFactory.createTocXml(book.id)

    const collectionObject = cheerio.load(content, {
      xmlMode: true,
      decodeEntities: false,
      xml: {
        decodeEntities: false,
      },
    })

    const collectionMeta = []

    collectionObject('*')
      .find('collection-meta')
      .each((i, elem) => {
        collectionMeta[i] = `<collection-meta>${collectionObject(
          elem,
        ).html()}</collection-meta>`
      })

    const collectionMetaContent = collectionMeta.join('')

    return collectionMetaContent
  }

  async updateExtractConvertedFile(book) {
    const bookMetadata = this.createBookMeta(book)

    const collectionMeta = await this.createCollectionMeta(book)

    const replacements = {
      'book-part-wrapper book-meta': bookMetadata,
    }

    let content = await FileService.getSourceToBuffer(this.convertedXml.file.id)

    if (book.settings.chapterIndependently) {
      content = XmlFactory.replaceXmlTags(content, replacements)

      const dataContent = cheerio.load(content, {
        xmlMode: true,
        decodeEntities: false,
        xml: {
          decodeEntities: false,
        },
      })

      dataContent(collectionMeta).insertBefore('book-part-wrapper book-meta')

      content = dataContent.html()

      this.convertedXml.file = await FileService.update(
        this.convertedXml.file.id,
        { content },
      )
    }
  }
}

module.exports = IngestToPMC
