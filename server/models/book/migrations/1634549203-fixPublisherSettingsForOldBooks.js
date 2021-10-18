const { useTransaction } = require('@coko/server')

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
           * Existing books don't have a publisher field in their settings.
           * This field is an organization id, which when asked for by the UI
           * will run a `findById`, so it needs to exist.
           *
           * Make the publisher for all existing books the organization that
           * the book belongs to.
           */

          patchData.publisher = book.organizationId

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
