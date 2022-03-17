const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
  Collection,
} = require('@pubsweet/models')

const { pick } = require('lodash')

const BookComponentConversion = require('./bookComponentConversion')
const OrderService = require('../orderService/orderService')

class PdfConversion extends BookComponentConversion {
  remoteFolderPath = '/submit'

  async handleMessage() {
    const dataConversion = await super.handleMessage()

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

  // eslint-disable-next-line class-methods-use-this
  async validateMessage() {
    return true
  }
}

module.exports = PdfConversion
