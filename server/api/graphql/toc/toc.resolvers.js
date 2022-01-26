/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
// const { useTransaction } = require('@coko/server')

const { Toc, User, Errors } = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')

const { TocService } = require('../../../services')

const getToc = async (_, { id }) => Toc.query().findOne({ id })

const publishTocs = async (_, { toc }, ctx) => {
  const publishedTocs = []

  // eslint-disable-next-line no-plusplus
  for (let i = 0, len = toc.length; i < len; i++) {
    await useTransaction(async transaction => {
      const chapter = new TocService({
        id: toc[i],
        userId: ctx.user,
        transaction,
      })

      publishedTocs.push(await chapter.executeCommand('publishComponent'))
    })
  }

  return publishedTocs.filter(d => !!d)
}

const publishBookComponents = async (_, { toc }, ctx) => {
  const publishedTocs = []

  // eslint-disable-next-line no-plusplus
  for (let i = 0, len = toc.length; i < len; i++) {
    await useTransaction(async transaction => {
      const chapter = new TocService({
        id: toc[i],
        userId: ctx.user,
        transaction,
      })

      publishedTocs.push(await chapter.executeCommand('publishComponent'))
    })
  }

  return publishedTocs.filter(d => !!d)
}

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
  Mutation: {
    publishTocs,
  },
}
