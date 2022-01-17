const {
  NcbiNotificationMessage,
  BookComponent,
  Book,
} = require('@pubsweet/models')

const { pick } = require('lodash')

const BookComponentConversion = require('./bookComponentConversion')

class BookXmlConversion extends BookComponentConversion {
  remoteFolderPath = '/convert/xml/book/out'

  async handleMessage() {
    const dataConversion = super.handleMessage()
    const parsedData = await this.extractDatafromConvertedFile()

    const notificationData = await NcbiNotificationMessage.query().findOne({
      jobId: this.notification.data.id,
    })

    const { bookId } = await BookComponent.query().findOne({
      id: notificationData.bookComponentId,
    })

    if (parsedData) {
      const pubDate = await parsedData.metadata.pubDate

      const book = await Book.query(this.trx).findById(bookId)

      const patchData = {
        altTitle: parsedData.metadata.alt_title,
        edition: parsedData.metadata.edition,
        subTitle: parsedData.metadata.sub_title,
        title: parsedData.metadata.title,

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
            ...pick(parsedData.metadata, ['dateType', 'publicationFormat']),
          },
        },
      }

      await book.$query(this.trx).patch(patchData)
    }

    return dataConversion
  }
}

module.exports = BookXmlConversion
