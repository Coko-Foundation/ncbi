const { useTransaction } = require('@coko/server')
const { has } = require('lodash')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const Book = require('../server/models/book/book')

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const books = await Book.query(trx)

      return Promise.all(
        books.map(book => {
          const { settings } = book
          if (!settings) return null
          const patchData = { ...settings }

          /**
           * There must have been some iterations where an invalid setting
           * "requireApprovalPreview" was being written in the book settings.
           * Remove it completely. No need to reassign to a new value, as the
           * value exists in the "approvalPreviewer" setting.
           */

          if (has(settings, 'requireApprovalPreview')) {
            delete patchData.requireApprovalPreview
          }

          /**
           * Patch the settings
           */

          return book.$query(trx).patch({
            settings: patchData,
          })
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
