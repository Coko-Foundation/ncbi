/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
// const { useTransaction } = require('@coko/server')

const { Toc, User, Errors } = require('@pubsweet/models')

const getToc = async (_, { bcmsId }) => Toc.query().findOne({ alias: bcmsId })

module.exports = {
  Toc: {
    async alias(toc) {
      return `bcms${toc.alias}`
    },
    async owner(toc) {
      return User.query().findOne({
        id: toc.ownerId,
      })
    },
    async tocFiles(toc) {
      return await Toc.getFiles()
        .where({ 'file_versions.category': 'toc' })
        .for(toc.id)
        .orderByRaw('file_versions.version_name::int desc')
    },
    async errors(toc, _, ctx) {
      const errorslist = await Errors.query()
        .where({ bcmsId: toc.alias, history: false })
        .orderBy('created')

      return errorslist
    },
  },
  Query: {
    getToc,
  },
}
