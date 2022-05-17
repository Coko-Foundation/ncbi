const { Errors } = require('@pubsweet/models')
const decoder = require('html-entities')
const pick = require('lodash/pick')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

class Error {
  constructor(entity) {
    this.entity = entity
  }

  async saveErrors() {
    const {
      bookComponent,
      notification: {
        data: { status, notices, id },
      },
    } = this.entity

    logger.info(
      `Kafka Start saving Errors for BookComponent id: ${bookComponent.id}`,
    )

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
          objectId: bookComponent.alias,
          jobId: id,
        }),
      ),
    )

    logger.info(
      `kafka Errors Saved for BookComponent alias: ${bookComponent.alias} `,
    )
  }
}

module.exports = Error
