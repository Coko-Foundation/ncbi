const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const PdfConversion = require('./PdfConversion')

const handler = {
  async apply(target, property, args) {
    if (
      property === 'handleMessage' &&
      target.notification.data.chapter === ''
    ) {
      const dataConversion = target[property].apply(this, args)

      const parsedData = await target.extractDatafromConvertedFile()

      const notificationData = await NcbiNotificationMessage.query().findOne({
        jobId: target.notification.data.id,
      })

      const { bookId } = await BookComponent.query().findOne({
        id: notificationData.bookComponentId,
      })

      if (parsedData) {
        await Book.query(target.trx)
          .patch({ title: parsedData.bookTitle })
          .findOne({ id: bookId })
      }

      return dataConversion
    }

    return target[property].apply(this, args)
  },
}

class ProxyConversion {
  constructor() {
    return new Proxy(new PdfConversion(), handler)
  }
}

module.exports = ProxyConversion
