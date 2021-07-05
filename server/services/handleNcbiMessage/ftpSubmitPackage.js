/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const {
  NcbiNotificationMessage,
  // ActivityLog,
  Book,
  Organisation,
} = require('@pubsweet/models')

const { Chapter } = require('..')

const SubmitMeta = require('../xmlBaseModel/submitMeta')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { PackageCollection, Domain } = require('..')

// const { getPubsub } = pubsubManager

// const logger = getRawLogger()

class FtpSubmitPackage extends HandleNcbiMessage {
  remoteFolderPath = '/submit'
  async handleMessage() {
    const submitMeta = new SubmitMeta(
      this.extract.files[this.notification.data.id]['meta.xml'],
    )

    let book = await this.checkBookBySubmitId(submitMeta.bookSubmitId)

    if (!book) {
      if (submitMeta.submissionType === 'book') {
        const domain = new Domain({
          bookSubmitId: submitMeta.bookSubmitId,
          title: submitMeta.bookSubmitId,
          workflow: submitMeta.workflow,
          organisationId: this.organization.id,
          settings: {
            chapterIndependently: false,
            formatPublicationDate: 'YYYY',
            formatChapterDate: null,
          },
          user: null,
          transaction: this.trx,
        })

        book = await domain.executeCommand('create')

        // create bookComponent only for the case of wholebook scenario
        // with empty filename
        if (book.settings && book.settings.chapterIndependently === false) {
          await Chapter.createVersion({
            bookId: book.id,
            versionName: '1',
            componentType: 'chapter',
            filename: null,
            fileId: null,
            ownerId: null,
            files: [],
            isWholeBook: true,
            transaction: this.trx,
          })
        }
      } else {
        throw Error(
          `There is no book id ${submitMeta.domainId} for publisher ${this.notification.data.publisher}`,
        )
      }
    }

    await this.sentForConversion(book, submitMeta)
  }

  // eslint-disable-next-line class-methods-use-this
  async sentForConversion(book, submitMeta) {
    const files = await this.transformFiles(this.notification.data.id)

    const { source } = this.extract.filesCategory[this.notification.data.id]

    const { data: createdBookComponent } = await Chapter.createVersion({
      bookId: book.id,
      componentType: 'chapter',
      filename: source.find(s => s.category === 'source').name,
      fileId: source.find(s => s.category === 'source').id,
      ownerId: null,
      files,
      isWholeBook: submitMeta.submissionType === 'book',
      transaction: this.trx,
    })

    let iteration = {}

    const opt = {
      domain: book.domain,
    }

    let type = ''

    if (submitMeta.submissionType === 'book') {
      type = 'wholeBookXmlConversion'
    } else if (submitMeta.submissionType === 'chapter') {
      type = 'xmlConversion'
      opt.chapter = submitMeta.chapterId
    }

    iteration = await PackageCollection.sendForConversion(type, [source], opt)

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value

      const chapter = new Chapter({
        id: createdBookComponent.id,
        transaction: this.trx,
      })

      await chapter.executeCommand('submitComponent')

      data.bookComponentId = createdBookComponent.id
      msg = await iteration.next()
    }
  }

  async checkBookBySubmitId(bookSubmitId) {
    const isAlias = /^BCMS.+\d$/.test(bookSubmitId)

    const search = {
      organisationId: this.organization.id,
    }

    if (isAlias) {
      search.alias = bookSubmitId.replace(/\D/g, '')
    } else {
      search.bookSubmitId = bookSubmitId
    }

    const [book] = await Book.query().where(search)

    return book
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage(notification) {
    this.organization = await Organisation.query().findOne({
      abbreviation: notification.data.publisher,
    })

    return this.organization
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
