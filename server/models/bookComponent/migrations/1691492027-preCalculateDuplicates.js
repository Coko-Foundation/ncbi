/* eslint-disable no-await-in-loop */
/* eslint-disable import/no-dynamic-require */
const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
const BookComponent = require(`${process.cwd()}/server/models/bookComponent/bookComponent`)

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const bookComponents = await BookComponent.query(trx)

      // eslint-disable-next-line no-plusplus
      for (let i = 0; i < bookComponents.length; i++) {
        const found = await knex.raw(
          `select id from book_component bc where book_components  @> '["${bookComponents[i].id}"]'`,
        )

        if (found.rowCount > 0) {
          await BookComponent.query(trx)
            .patch({
              metadata: { ...bookComponents[i].metadata, isDuplicate: true },
            })
            .findOne({ id: bookComponents[i].id })
        }
      }
    })
  } catch (error) {
    throw new Error(error)
  }
}
