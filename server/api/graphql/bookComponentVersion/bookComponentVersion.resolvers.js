/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const { BookComponent, User } = require('@pubsweet/models')

const PreviewCreate = require('../../../services/bookComponent/previewCreate')

const reconvertBookComponent = async (_, { id }, ctx) => {
  const bookComponent = await BookComponent.query().findOne({ id })

  const previewCreate = new PreviewCreate(bookComponent)
  await previewCreate.start()

  return bookComponent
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
  },
  Mutation: {
    reconvertBookComponent,
  },
}
