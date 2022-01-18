const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
/* eslint-disable-next-line import/no-unresolved */
const Collection = require('../server/models/collection/collection')

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const collections = await Collection.query(trx)

      return Promise.all(
        collections.map(collection => {
          const { metadata } = collection

          const editors = metadata.editor
          let newEditors = editors

          newEditors =
            editors.length && editors.map(x => ({ ...x, degrees: null }))

          delete metadata.editor

          const patchData = {
            metadata: {
              ...metadata,
              editor: newEditors,
            },
          }

          return collection.$query(trx).patch(patchData)
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
