const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const BookComponent = require('../server/models/bookComponent/bookComponent')

exports.up = async knex => {
  try {
    const modelMetadata = BookComponent.schema.properties.metadata
    const defaultMetadata = modelMetadata.default

    const fieldsToClean = ['author', 'editor', 'collaborativeAuthors']

    return useTransaction(async trx => {
      const bookComponents = await BookComponent.query(trx)

      return Promise.all(
        bookComponents.map(bookComponent => {
          const { metadata: existingMetadata } = bookComponent
          const modifiedMetadata = { ...existingMetadata }

          fieldsToClean.forEach(field => {
            if (!Array.isArray(existingMetadata[field])) {
              modifiedMetadata[field] = []
            }
          })

          const newMetadata = {
            ...defaultMetadata,
            ...modifiedMetadata,
          }

          const patchData = {
            metadata: newMetadata,
          }

          return bookComponent.$query(trx).patch(patchData)
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
