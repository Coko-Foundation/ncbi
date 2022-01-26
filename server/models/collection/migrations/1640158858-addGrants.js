const { useTransaction } = require('@coko/server')
const { has } = require('lodash')

// Paths are relative to the generated migrations folder
/* eslint-disable import/no-unresolved */
const Collection = require('../server/models/collection/collection')
const Book = require('../server/models/book/book')
const BookComponent = require('../server/models/bookComponent/bookComponent')
/* eslint-enable import/no-unresolved */

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const collections = await Collection.query(trx)
      const books = await Book.query(trx)
      const bookComponents = await BookComponent.query(trx)

      const combined = [...collections, ...books, ...bookComponents]

      return Promise.all(
        combined.map(entity => {
          const { metadata } = entity
          const modifiedMetadata = { ...metadata }

          if (!has(metadata, 'grants')) {
            modifiedMetadata.grants = []
          }

          const patchData = {
            metadata: modifiedMetadata,
          }

          return entity.$query(trx).patch(patchData)
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
