const notify = require('../../notify')

const Error = require('./error')

class ConversionError extends Error {
  errorCategory = 'conversion-errors'
  async handleError() {
    await this.saveErrors()

    if (this.entity.bookComponent) {
      notify('errors', {
        bookComponentId: this.entity.bookComponent.id,
        bookComponentTitle: this.entity.bookComponent.title,
        errors: this.entity.notification.data.notices,
        ownerId: this.entity.bookComponent.ownerId,
        type: 'conversion',
      })
    }
  }
}

module.exports = ConversionError
