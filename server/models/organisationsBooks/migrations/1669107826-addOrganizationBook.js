/* eslint-disable import/no-dynamic-require */

const { useTransaction } = require('@coko/server')
const { has } = require('lodash')

// Paths are relative to the generated migrations folder
const Book = require(`${process.cwd()}/server/models/book/book`)

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const books = await Book.query(trx)

      const orgBookMap = {}

      const updatedBook = await Promise.all(
        books.map(book => {
          const { organisationId, settings } = book

          if (!settings) return null

          orgBookMap[book.id] = []

          if (organisationId) {
            orgBookMap[book.id].push({
              id: organisationId,
              organizationType: 'publisher',
            })
          }

          if (has(settings, 'publisher')) {
            orgBookMap[book.id].push({
              id: settings.publisher,
              organizationType: 'namedPublisher',
            })

            // eslint-disable-next-line no-param-reassign
            delete book.settings.publisher
          }

          return book
            .$query(trx)
            .patch({
              settings: book.settings,
            })
            .returning('*')
        }),
      )

      await Promise.all(
        updatedBook.map(book => {
          return book
            .$relatedQuery('organizations', trx)
            .relate(orgBookMap[book.id])
        }),
      )

      return true
    })
  } catch (error) {
    throw new Error(error)
  }
}
