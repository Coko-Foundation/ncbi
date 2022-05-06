const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
  Collection,
  File,
} = require('@pubsweet/models')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { pick } = require('lodash')

const BookComponentConversion = require('./bookComponentConversion')
const OrderService = require('../orderService/orderService')
const { model: Events } = require('../events/eventService')

class PdfConversion extends BookComponentConversion {
  remoteFolderPath = '/submit'

  async handleMessage() {
    let dataConversion = await super.handleMessage()

    if (dataConversion.bookComponent && dataConversion.bookComponent.bookId) {
      const bookCover = await Book.query(this.trx).findOne({
        id: dataConversion.bookComponent.bookId,
      })

      dataConversion = {
        ...dataConversion,
        ...(await this.applyCover(bookCover)),
      }
    }

    if (dataConversion.bookComponent && dataConversion.bookComponent.bookId) {
      const bookCover = await Book.query(this.trx).findOne({
        id: dataConversion.bookComponent.bookId,
      })

      dataConversion = {
        ...dataConversion,
        ...(await this.applyCover(bookCover)),
      }
    }

    if (!this.notification.data.chapter) {
      // eslint-disable-next-line no-restricted-syntax

      const parsedData = await this.extractDatafromConvertedFile()

      const notificationData = await NcbiNotificationMessage.query(this.trx)
        .findOne({
          jobId: this.notification.data.id,
        })
        .throwIfNotFound()

      if (notificationData.bcmsId) {
        const bookComponent = await BookComponent.query(this.trx)
          .findOne({
            alias: notificationData.bcmsId,
          })
          .throwIfNotFound()

        if (parsedData) {
          const book = await Book.query(this.trx).findById(bookComponent.bookId)
          const pubDate = await parsedData.metadata.pubDate

          await Book.query(this.trx)
            .patch({
              metadata: {
                ...book.metadata,
                ...pick(parsedData.metadata, [
                  'doi',
                  'volume',
                  'pub_name',
                  'pub_loc',
                ]),
                pubDate: {
                  ...pubDate,
                  ...pick(parsedData.metadata, [
                    'dateType',
                    'publicationFormat',
                  ]),
                },
              },
              subTitle: parsedData.metadata.sub_title,
              altTitle: parsedData.metadata.alt_title,
              edition: parsedData.metadata.edition,
              title: parsedData.metadata.title,
            })
            .findOne({ id: bookComponent.bookId })
            .returning('*')
            .throwIfNotFound()

          if (book.collectionId) {
            const collection = await Collection.query(this.trx).findOne({
              id: book.collectionId,
            })

            await OrderService.model(collection, {
              transaction: this.trx,
              exclude: itm => itm.settings.isCollectionGroup,
              deep: true,
            })
          }
        }
      }
    }

    return dataConversion
  }

  async applyCover(book) {
    logger.info(`Saving Cover for Book ${book.id}`)
    const files = await this.transformFiles(this.notification.data.id)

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
        domains: [book.alias],
        cover: fileCover,
        bcmsDomains: [book.domain],
      })
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage() {
    return true
  }
}

module.exports = PdfConversion
