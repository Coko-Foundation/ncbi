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
    const dataConversion = super.handleMessage()

    // eslint-disable-next-line no-restricted-syntax

    const parsedData = await this.extractDatafromConvertedFile()

    const notificationData = await NcbiNotificationMessage.query().findOne({
      jobId: this.notification.data.id,
    })

    const { bookId } = await BookComponent.query().findOne({
      id: notificationData.bookComponentId,
    })

    if (parsedData) {
      await Book.query(this.trx)
        .patch({ title: parsedData.metadata.title })
        .findOne({ id: bookId })
    }

    return dataConversion
  }
}

module.exports = BookXmlConversion
