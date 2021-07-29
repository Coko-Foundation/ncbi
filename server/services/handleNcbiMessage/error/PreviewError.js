const notify = require('../../notify')

const Error = require('./error')

class PreviewError extends Error {
  errorCategory = 'loading-errors'
  async handleError() {
    await this.saveErrors()

    if (this.entity.bookComponent) {
      notify('errors', {
        bookComponentId: this.entity.bookComponent.id,
        bookComponentTitle: this.entity.bookComponent.title,
        errors: this.entity.notification.data.notices,
        ownerId: this.entity.bookComponent.ownerId,
        type: 'preview',
      })
    }
  }
}

module.exports = PreviewError
