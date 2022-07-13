/* eslint-disable import/no-dynamic-require */
const { useTransaction } = require('@coko/server')

// Paths are relative to the generated migrations folder
const BookComponent = require(`${process.cwd()}/server/models/bookComponent/bookComponent`)

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const bookComponents = await BookComponent.query(trx)

      return Promise.all(
        bookComponents.map(bookComponent => {
          const { metadata } = bookComponent
          const patchData = { ...metadata }

          const oldSubtitle = patchData.sub_title

          if (typeof oldSubtitle === 'string') {
            patchData.sub_title = []
            patchData.sub_title.push(oldSubtitle)
          }

          /**
           * Patch the metadata
           */

          return bookComponent.$query(trx).patch({
            metadata: patchData,
          })
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
