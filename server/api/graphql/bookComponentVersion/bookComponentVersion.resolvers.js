/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const { BookComponentVersion } = require('@pubsweet/models')
const { BookComponentService } = require('../../../services')
const PreviewCreate = require('../../../services/bookComponent/previewCreate')

const reconvertBookComponent = async (_, { id }, ctx) => {
  const bookComponentService = await BookComponentService.getBookComponent({
    id,
  })

  const previewCreate = new PreviewCreate(bookComponentService)
  await previewCreate.start()

  // need to sent the updated version of the bookComponent so it can take advanced of the changed status
  return bookComponentService.model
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
