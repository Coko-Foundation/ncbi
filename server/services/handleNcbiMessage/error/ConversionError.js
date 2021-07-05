const { Errors } = require('@pubsweet/models')

const pick = require('lodash/pick')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const notify = require('../../notify')
const Error = require('./error')

const logger = getRawLogger()

class ConversionError extends Error {
  async handleError() {
    const {
      bookComponent,
      notification: {
        data: { status, notices, id },
      },
    } = this.entity

    if (bookComponent) {
      logger.kafka(
        `Start saving Errors for BookComponent id: ${bookComponent.id} `,
      )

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

      logger.kafka(`Errors Saved for BookComponent id: ${bookComponent.id} `)
    }

    notify('errors', {
      bookComponentId: bookComponent.id,
      bookComponentTitle: bookComponent.title,
      errors: notices,
      ownerId: bookComponent.ownerId,
      type: 'conversion',
    })
  }
}

module.exports = ConversionError
