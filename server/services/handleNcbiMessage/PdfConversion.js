const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const BookComponentConversion = require('./bookComponentConversion')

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
          await Book.query(this.trx)
            .patch({ title: parsedData.metadata.title })
            .findOne({ id: bookComponent.bookId })
            .throwIfNotFound()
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
