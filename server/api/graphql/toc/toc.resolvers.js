/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
// const { useTransaction } = require('@coko/server')

const { Toc, User, Errors } = require('@pubsweet/models')

const getToc = async (_, { bcmsId }, ctx) =>
  Toc.query().findOne({ alias: bcmsId })

module.exports = {
  Toc: {
    async alias(bookComponent) {
      return `bcms${bookComponent.alias}`
    },
    async owner(bookComponent) {
      return User.query().findOne({
        id: bookComponent.ownerId,
      })
    },
    async tocFiles(toc) {
      return await Toc.getFiles()
        .where({ 'file_versions.category': 'toc' })
        .for(toc.id)
        .orderByRaw('file_versions.version_name::int desc')
    },
    async errors(bookComponent, _, ctx) {
      const errorslist = await Errors.query()
        .where({ bcmsId: bookComponent.alias, history: false })
        .orderBy('created')

      return errorslist
    },
  },
  Query: {
    getToc,
  },
}
