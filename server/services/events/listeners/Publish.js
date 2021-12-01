/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const { Book } = require('@pubsweet/models')

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const { Chapter } = require('../..')

const logger = getRawLogger()
class Publish {
  async handle({ bookComponent }) {
    const {
      settings: { approvalOrgAdminEditor, approvalPreviewer },
    } = await Book.query().findOne({ id: bookComponent.bookId })

    if (bookComponent.componentType !== 'toc') {
      if (!(approvalOrgAdminEditor || approvalPreviewer)) {
        useTransaction(async transaction => {
          logger.info(`kafka Start Publishing Automatically`)

          const chapter = new Chapter({
            id: bookComponent.id,
            userId: bookComponent.ownerId,
            transaction,
            manual: false,
          })

          await chapter.executeCommand('publishComponent')
        })
      }
    }
  }
}

module.exports = Publish
