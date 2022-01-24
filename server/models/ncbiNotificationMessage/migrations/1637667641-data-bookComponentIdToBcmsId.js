const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const NcbiNotificationMessage = require('../server/models/ncbiNotificationMessage/ncbiNotificationMessage')
/* eslint-disable-next-line import/no-unresolved */
const BookComponent = require('../server/models/bookComponent/bookComponent')

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const ncbiNotificationMessage = await NcbiNotificationMessage.query(trx)

      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = ncbiNotificationMessage.length; i < len; i++) {
        // eslint-disable-next-line no-await-in-loop
        const bookComponent = await BookComponent.query(trx).findOne({
          id: ncbiNotificationMessage[i].bookComponentId,
        })

        if (bookComponent) {
          // eslint-disable-next-line no-await-in-loop
          await NcbiNotificationMessage.query(trx)
            .patch({ bcmsId: bookComponent.alias })
            .findOne({ id: ncbiNotificationMessage[i].id })
        }
      }
    })
  } catch (error) {
    throw new Error(error)
  }
}
