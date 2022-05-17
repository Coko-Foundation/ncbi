const { NcbiNotificationMessage, BookComponent } = require('@pubsweet/models')
const HandleNcbiMessage = require('./handleNcbiMessage')

class CoverPreview extends HandleNcbiMessage {
  async handleMessage() {
    // eslint-disable-next-line no-unused-vars
    const { objectId } = await NcbiNotificationMessage.query(this.trx).findOne({
      jobId: this.notification.data.id,
    })

    this.bookComponent = await BookComponent.query(this.trx).findOne({
      alias: objectId,
    })

    return {
      bookComponent: this.bookComponent,
      error: this.notification.hasErrors(),
      notification: this.notification,
    }
  }
}

module.exports = CoverPreview
