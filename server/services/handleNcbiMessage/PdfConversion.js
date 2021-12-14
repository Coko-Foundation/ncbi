const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const BookComponentConversion = require('./bookComponentConversion')

class PdfConversion extends BookComponentConversion {
  remoteFolderPath = '/submit'

  async handleMessage() {
    const dataConversion = super.handleMessage()

    if (!this.notification.data.chapter) {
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
          .debug()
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
