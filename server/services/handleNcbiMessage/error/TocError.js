const { Errors } = require('@pubsweet/models')
const decoder = require('html-entities')
const pick = require('lodash/pick')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const Error = require('./error')

const notify = require('../../notify')

const logger = getRawLogger()

class PreviewError extends Error {
  errorCategory = 'loading-errors'
  async handleError() {
    await this.saveErrors()

    if (this.entity.toc) {
      notify('errors', {
        bookComponentId: this.entity.toc.id,
        bookComponentTitle: this.entity.toc.title,
        errors: this.entity.notification.data.notices,
        ownerId: this.entity.toc.ownerId,
        type: 'preview',
      })
    }
  }

  async saveErrors() {
    const {
      toc,
      notification: {
        data: { status, notices, id },
      },
    } = this.entity

    logger.info(`Kafka Start saving Errors for BookComponent id: ${toc.id}`)

    if (status === 3 && notices.length === 0) {
      notices.push({
        notice_type_name: 'system',
        error_type: 'system',
        assignee: 'system',
        severity: 'error',
        message:
          'System error: please contact NCBI Bookshelf System Admin by email at booksauthors@ncbi.nlm.nih.gov or by BCMS chat mentioning @Sysadmin.',
      })
    }

    await Errors.query(this.entity.trx).insert(
      notices.map(notice =>
        Object.assign(pick(notice, ['assignee', 'severity']), {
          message: decoder.decode(notice.message),
          noticeTypeName: notice.notice_type_name,
          errorType: notice.error_type,
          errorCategory: this.errorCategory,
          objectId: toc.alias,
          jobId: id,
        }),
      ),
    )

    logger.info(`kafka Errors Saved for BookComponent alias: ${toc.alias} `)
  }
}

module.exports = PreviewError
