/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const {
  BookComponent,
  User,
  BookComponentFile,
  SourceConvertedFile,
} = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')

const PreviewCreate = require('../../../services/bookComponent/previewCreate')

const reconvertBookComponent = async (_, { id }, ctx) => {
  return useTransaction(async trx => {
    const bookComponent = await BookComponent.query().findOne({ id })

    const previewCreate = new PreviewCreate(bookComponent, trx)
    await previewCreate.start()

    return bookComponent
  })
}

const updateTagFile = async (_, { id, tag }, ctx) => {
  const { bookComponentId } = await BookComponentFile.query().findOne({ id })

  await BookComponentFile.query()
    .patch({ tag: null })
    .where({ bookComponentId, tag })

  return BookComponentFile.query().patch({ tag }).findOne({ id }).returning('*')
}

module.exports = {
  BookComponentVersion: {
    async convertedFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(
        file => file.category === 'converted',
      )
    },
    async sourceFile(bookComponentVersion, _, ctx) {
      const bookComponent = await BookComponent.query().findOne({
        bookComponentVersionId: bookComponentVersion.bookComponentId,
      })

      return await BookComponent.getFiles({})
        .where({ 'book_component_files.category': 'source' })
        .for(bookComponent)
    },
  },
  BookComponentFile: {
    async owner(bookComponentFile) {
      return await User.query().findOne({
        id: bookComponentFile.ownerId,
      })
    },
    async relatedBookComponentFile({ category, bcfId: sourceId }) {
      if (category !== 'source') return []

      const related = await SourceConvertedFile.query().where({
        sourceId,
      })

      return related.map(r => r.convertedId)
    },
  },
  Mutation: {
    updateTagFile,
    reconvertBookComponent,
  },
}
