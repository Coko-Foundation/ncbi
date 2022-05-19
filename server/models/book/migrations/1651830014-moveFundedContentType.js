/* eslint-disable import/no-dynamic-require */
const { useTransaction } = require('@coko/server')
const { has, get } = require('lodash')

// Paths are relative to the generated migrations folder
const Book = require(`${process.cwd()}/server/models/book/book`)

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const books = await Book.query(trx)

      return Promise.all(
        books.map(book => {
          const { settings } = book
          let fundedContentType = null

          if (has(settings, 'fundedContentType')) {
            fundedContentType = get(settings, 'fundedContentType')
          }

          /**
           * Patch the settings
           */
          if (fundedContentType) {
            return book.$query(trx).patch({
              fundedContentType,
            })
          }

          return true
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
