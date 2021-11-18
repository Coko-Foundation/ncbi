/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const {
  NcbiNotificationMessage,
  // ActivityLog,
  Book,
  Organisation,
} = require('@pubsweet/models')

const { logger } = require('@coko/server')
const { Chapter } = require('..')

const SubmitMeta = require('../xmlBaseModel/submitMeta')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { PackageCollection, Domain } = require('..')

const FileService = require('../file/fileService')
// const { getPubsub } = pubsubManager

// const logger = getRawLogger()

class FtpSubmitPackage extends HandleNcbiMessage {
  remoteFolderPath = '/submit'
  async handleMessage() {
    const submitMeta = new SubmitMeta(
      await FileService.getSourceToBuffer(
        (await this.extract.files[this.notification.data.id]['meta.xml']).id,
      ),
    )

    let book = await this.checkBookBySubmitId(submitMeta.bookSubmitId)

    if (!book) {
      logger.info('creating bookkkkkkkkkkk ************************')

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
            publisher: this.organization.id,
          },
          user: null,
          transaction: this.trx,
        })

        book = await domain.executeCommand('create')
      } else {
        throw Error(
          `There is no book id ${submitMeta.domainId} for publisher ${this.notification.data.publisher}`,
        )
      }
    }

    logger.info(
      `Start converting ***********************************************`,
    )

    await this.sentForConversion(book, submitMeta)
  }

  // eslint-disable-next-line class-methods-use-this
  async sentForConversion(book, submitMeta) {
    try {
      logger.info(book)
      logger.info(submitMeta)
      const files = await this.transformFiles(this.notification.data.id)

      const { source } = this.extract.filesCategory[this.notification.data.id]

      logger.info('Creating packageeeeeeeeeeeeeee ************************')

      const { data: createdBookComponent } = await Chapter.createVersion({
        bookId: book.id,
        componentType: 'chapter',
        filename: source.find(s => s.category === 'source').name,
        fileId: source.find(s => s.category === 'source').id,
        ownerId: null,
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
      } else if (submitMeta.submissionType === 'chapter') {
        type = 'xmlConversion'
        opt.chapter = submitMeta.chapterId
      }

      logger.info(
        'Trying to send package for conversion ************************',
      )

      logger.info(`${type}-${JSON.stringify(opt)}`)

      iteration = await PackageCollection.sendForConversion(
        type,
        [source],
        opt,
        this.trx,
      )

      const { value } = await iteration.next()

      value.bookComponentId = createdBookComponent.id

      await iteration.next()

      const chapter = new Chapter({
        id: createdBookComponent.id,
        transaction: this.trx,
      })

      await chapter.executeCommand('submitComponent')

      this.bookComponent = createdBookComponent
    } catch (e) {
      logger.info(e)
    }
  }

  async checkBookBySubmitId(bookSubmitId) {
    const isAlias = /^bcms.+\d$/.test(bookSubmitId.toLowerCase())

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
