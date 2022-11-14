/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const {
  NcbiNotificationMessage,
  Book,
  Organisation,
  File,
  User,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { Chapter } = require('..')

const SubmitMeta = require('../xmlBaseModel/submitMeta')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { PackageCollection, Domain } = require('..')

const FileService = require('../file/fileService')
const { model: Events } = require('../events/eventService')

class FtpSubmitPackage extends HandleNcbiMessage {
  remoteFolderPath = '/submit'
  async handleMessage() {
    const submitMeta = new SubmitMeta(
      await FileService.getSourceToBuffer(
        (await this.extract.files[this.notification.data.id]['meta.xml']).id,
      ),
    )

    this.user = await User.query(this.trx).findOne({ username: 'ftp' })

    let book = await this.checkBookBySubmitId(submitMeta.bookSubmitId)

    if (!book) {
      if (submitMeta.submissionType === 'book') {
        const domain = new Domain({
          bookSubmitId: submitMeta.bookSubmitId,
          title: submitMeta.bookSubmitId,
          workflow: submitMeta.workflow,
          organisationId: this.organization.id,
          collectionId: null,
          settings: {
            chapterIndependently: false,
            formatPublicationDate: 'YYYY',
            formatChapterDate: null,
            namedPublisher: this.organization.id,
          },
          user: this.user.id || null,
          transaction: this.trx,
        })

        book = await domain.executeCommand('create')

        book = await Book.query(this.trx).findOne({ id: book.id })
      } else {
        throw Error(
          `There is no book id ${submitMeta.domainId} for publisher ${this.notification.data.publisher}`,
        )
      }
    }

    // Checking if this is an object of Model Book
    // we need to check the requests during creation because may in case of 502 gateway
    // doesnt return a book nor throwing an error . Execute Command create book
    if (book.type === 'book') {
      await this.applyCover(book)
      await this.sentForConversion(book, submitMeta)
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async sentForConversion(book, submitMeta) {
    const files = await this.transformFiles(
      this.notification.data.id,
      this.user.id || null,
    )

    const { source } = this.extract.filesCategory[this.notification.data.id]

    const { data: createdBookComponent } = await Chapter.createVersion({
      bookId: book.id,
      componentType: 'chapter',
      filename: source.find(s => s.category === 'source').name,
      fileId: source.find(s => s.category === 'source').id,
      ownerId: this.user.id || null,
      files,
      isWholeBook: submitMeta.submissionType === 'book',
      transaction: this.trx,
      category: 'source',
    })

    let iteration = {}

    const opt = {
      domain: book.domain,
    }

    let type = ''

    if (submitMeta.submissionType === 'book') {
      type = 'wholeBookXmlConversion'

      const bookWithAppliedValues = await book.getBookWithAppliedCollectionValues()
      const bookCollection = await book.getCollection(this.trx)

      opt.collection_id = (bookCollection.collection || {}).domain || null
      opt.collection_title = (bookCollection.collection || {}).title || null
      opt.publisher_name = bookWithAppliedValues.metadata.pub_name
      opt.publisher_loc = bookWithAppliedValues.metadata.pub_loc
      opt.source_type = bookWithAppliedValues.metadata.sourceType
      opt.version_name = bookWithAppliedValues.fundedContentType
      opt.version_number = bookWithAppliedValues.version
    } else if (submitMeta.submissionType === 'chapter') {
      type = 'xmlConversion'
      opt.chapter = submitMeta.chapterId
    }

    iteration = await PackageCollection.sendForConversion(
      type,
      [source],
      opt,
      this.trx,
    )

    const { value } = await iteration.next()

    value.objectId = createdBookComponent.id

    await iteration.next()

    const chapter = new Chapter({
      id: createdBookComponent.id,
      transaction: this.trx,
      currentUser: this.user.id || null,
    })

    await chapter.executeCommand('submitComponent')

    this.bookComponent = createdBookComponent
  }

  async checkBookBySubmitId(bookSubmitId) {
    const isAlias = /^bcms\d+$/.test(bookSubmitId.toLowerCase())

    const search = {
      organisationId: this.organization.id,
    }

    if (isAlias) {
      search.alias = bookSubmitId.replace(/\D/g, '')
    } else {
      search.bookSubmitId = bookSubmitId
    }

    const [book] = await Book.query(this.trx).where(search)

    return book
  }

  async applyCover(book) {
    logger.info(`Saving Cover for Book ${book.id}`)

    const files = await this.transformFiles(
      this.notification.data.id,
      this.user.id || null,
    )

    const cover = files.find(f => f.category === 'cover')

    if (cover) {
      await Book.query(this.trx)
        .patch({ fileCover: cover.id })
        .findOne({ id: book.id })

      const fileCover = await File.query(this.transaction).findOne({
        id: cover.id,
      })

      // Send for FTP upload!
      Events.notify('BookUpdated', {
        domains: [book.id],
        cover: fileCover,
        bcmsDomains: [book.domain],
      })
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage(notification) {
    if (notification.data.publisher) {
      this.organization = await Organisation.query().findOne({
        abbreviation: notification.data.publisher,
      })

      return this.organization
    }

    return false
  }

  async messageProcessed() {
    return await NcbiNotificationMessage.query(this.trx)
      .patch({
        proccessed: true,
      })
      .findOne({
        jobId: this.notification.data.id,
        proccessed: false,
      })
  }
}

module.exports = FtpSubmitPackage
