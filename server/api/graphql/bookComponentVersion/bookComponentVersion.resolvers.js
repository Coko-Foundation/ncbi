/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const {
  BookComponentVersion,
  BookComponent,
  User,
} = require('@pubsweet/models')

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
    async pdf(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter(file => file.category === 'pdf')
        .map(file => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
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
