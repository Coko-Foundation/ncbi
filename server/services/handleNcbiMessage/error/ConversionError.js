const { Errors } = require('@pubsweet/models')
const decoder = require('html-entities')
const pick = require('lodash/pick')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const Error = require('./error')

const notify = require('../../notify')

const logger = getRawLogger()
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

    /**
     * Can be inferred from – this.entity.bookComponent.metadata.filename
     */
    const expectedConvertedFilename = 'sb281.xml'

    /**
     * Need to find a way to retrieve this.
     */
    const convertedFileName = 'cer242.xml'

    if (expectedConvertedFilename !== convertedFileName) {
      notices.push({
        notice_type_name: 'file naming',
        error_type: 'Vendor',
        assignee: 'Vendor',
        severity: 'error',
        message: 'The converted file name must match the source file name',
      })
    }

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
          bcmsId: bookComponent.alias,
          jobId: id,
        }),
      ),
    )

    logger.info(
      `kafka Errors Saved for BookComponent alias: ${bookComponent.alias} `,
    )
  }
}

module.exports = ConversionError
