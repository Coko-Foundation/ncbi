/* eslint-disable no-await-in-loop */
const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const BookComponentConversion = require('./bookComponentConversion')

class BookXmlConversion extends BookComponentConversion {
  remoteFolderPath = '/convert/xml/book/out'

  async handleMessage() {
    super.handleMessage()

    // eslint-disable-next-line no-restricted-syntax
    for (const notification of this.notifications) {
      const parsedData = await this.extractDatafromConvertedFile(notification)

      const notificationData = await NcbiNotificationMessage.query().findOne({
        jobId: notification.data.id,
      })

      const { bookId } = await BookComponent.query().findOne({
        id: notificationData.bookComponentId,
      })

      if (parsedData) {
        await Book.query()
          .patch({ title: parsedData.bookTitle })
          .findOne({ id: bookId })
      }
    }
  }
}

module.exports = BookXmlConversion
