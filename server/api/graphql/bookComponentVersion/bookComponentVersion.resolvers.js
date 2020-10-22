/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')

const { BookComponent, BookComponentVersion } = require('@pubsweet/models')

// const reconvertBookComponent = async (_, { id }, ctx) => {

// }

module.exports = {
  BookComponentVersion: {
    async convertedFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(
        (file) => file.category === 'converted',
      )
    },
    async images(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter((file) => file.category === 'image')
        .map((file) => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
    async sourceFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(
        (file) => file.category === 'source',
      )
    },
    async supportFiles(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter((file) => file.category === 'support')
        .map((file) => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
  },
  Query: {
    // reconvertBookComponent,
  },
}
