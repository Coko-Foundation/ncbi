/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const { BookComponentVersion } = require('@pubsweet/models')
const PreviewCreate = require('../../../services/bookComponent/previewCreate')
const { BookComponent } = require('../bookComponent/bookComponent.resolvers')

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
    async images(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter(file => file.category === 'image')
        .map(file => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
    async sourceFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(file => file.category === 'source')
    },
    async supportFiles(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter(file => file.category === 'support')
        .map(file => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
  },
  Mutation: {
    reconvertBookComponent,
  },
}
