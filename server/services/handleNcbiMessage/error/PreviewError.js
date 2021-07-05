const { Errors } = require('@pubsweet/models')
const pick = require('lodash/pick')

const notify = require('../../notify')

const Error = require('./error')

class PreviewError extends Error {
  async handleError() {
    const {
      bookComponent,
      notification: {
        data: { status, notices, id },
      },
    } = this.entity.notification

    if (bookComponent) {
      if (status === 3 && notices.length === 0) {
        await Errors.query(this.entity.trx).insert({
          bookComponentId: bookComponent.id,
          jobId: id,
        })
      } else {
        await Errors.query(this.entity.trx).insert(
          notices.map(notice =>
            Object.assign(pick(notice, ['assignee', 'severity', 'message']), {
              noticeTypeName: notice.notice_type_name,
              errorType: notice.error_type,
              bookComponentId: bookComponent.id,
              jobId: id,
            }),
          ),
        )
      }
    }

    notify('errors', {
      bookComponentId: this.entity.bookComponent.id,
      bookComponentTitle: this.entity.bookComponent.title,
      errors: this.entity.notification.data.notices,
      ownerId: this.entity.bookComponent.ownerId,
      type: 'preview',
    })
  }
}

module.exports = PreviewError
