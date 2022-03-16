/* eslint-disable no-return-await */
const { NcbiNotificationMessage } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const FileService = require('../file/fileService')

const BookPartWrapper = require('../xmlBaseModel/bookPartWrapper')
const Book = require('../xmlBaseModel/book')
const XmlFactory = require('../xmlBaseModel/xmlFactory')

const logger = getRawLogger()

class HandleNcbiMessage {
  constructor() {
    this.remotePath = ''
    this.bookComponent = null
    this.toc = null
  }

  setNotification(notification) {
    this.notification = notification
  }

  async setExtract(extract) {
    this.extract = extract
  }

  setTransaction(trx) {
    this.trx = trx
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage(notification) {
    return await NcbiNotificationMessage.query().findOne({
      jobId: notification.data.id,
      proccessed: false,
      uploaded: true,
    })
  }

  // eslint-disable-next-line class-methods-use-this
  async messageProcessed() {
    return await NcbiNotificationMessage.query(this.trx)
      .patch({
        proccessed: true,
      })
      .findOne({
        jobId: this.notification.data.id,
        proccessed: false,
        uploaded: true,
      })
  }

  // eslint-disable-next-line class-methods-use-this
  checkIfTagExists(src, tag) {
    // eslint-disable-next-line no-useless-escape
    const re = `\.+<${tag}[> ]\.+`
    return new RegExp(re, 'si').test(src)
  }

  async extractDatafromConvertedFile() {
    let parsedData = null

    const {
      data: { id },
    } = this.notification

    try {
      const content = await FileService.getSourceToBuffer(
        this.extract.filesCategory[id].convertedFile.id,
      )

      if (this.checkIfTagExists(content.toString().substring(0, 500), 'book')) {
        parsedData = new Book(content.toString())
      } else {
        parsedData = new BookPartWrapper(content.toString())

        // trigger the hide in TOC search
        parsedData.metadata.hideInTOC = await XmlFactory.checkHideInTOC(
          content.toString(),
        )
      }

      logger.info(`kafka Parsed Message successfully - job id: ${id}`)
    } catch (e) {
      logger.error(`HandleNcbiMessage: ${e} , on job id: ${id}`)
      parsedData = null
    }

    return parsedData
  }

  async transformFiles(id, ownerId = null) {
    let files = []

    if (this.extract.filesCategory[id].convertedFile) {
      files.push({
        ...this.extract.filesCategory[id].convertedFile,
        bookComponentVersionId: null,
        category: 'converted',
        ownerId,
      })
    }

    files = files.concat(
      (this.extract.filesCategory[id].source || []).map(source => ({
        ...source,
        bookComponentVersionId: null,
        category: 'source',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].pdf || []).map(pdf => ({
        ...pdf,
        bookComponentVersionId: null,
        category: 'pdf',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].support || []).map(support => ({
        ...support,
        bookComponentVersionId: null,
        category: 'support',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].image || []).map(image => ({
        ...image,
        bookComponentVersionId: null,
        category: 'image',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].cover || []).map(cover => ({
        ...cover,
        bookComponentVersionId: null,
        category: 'cover',
        ownerId,
      })),
    )

    files = files.concat(
      (this.extract.filesCategory[id].supplement || []).map(supplement => ({
        ...supplement,
        bookComponentVersionId: null,
        category: 'supplement',
        ownerId,
      })),
    )

    return files
  }
}

module.exports = HandleNcbiMessage
