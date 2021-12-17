/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')
const { UserInputError } = require('apollo-server-express')

const {
  BookComponent,
  User,
  BookComponentFile,
  SourceConvertedFile,
} = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')
const { Chapter } = require('../../../services')

const reconvertBookComponent = async (_, { ids }, ctx) => {
  const bookComponents = await BookComponent.query().whereIn('id', ids)

  for (let i = 0; i < bookComponents.length; i += 1) {
    const bc = bookComponents[i]

    // eslint-disable-next-line no-await-in-loop
    await useTransaction(async trx => {
      const [sourceFile] = await BookComponent.latestComponentFiles(
        bc,
        'source',
        trx,
      )

      const [convertedFile] = await BookComponent.latestComponentFiles(
        bc,
        'converted',
        trx,
      )

      if (!convertedFile) {
        throw new UserInputError(
          'You cannot load preview without a converted file',
        )
      }

      if (
        (sourceFile &&
          (sourceFile.status === 'loading-preview' ||
            sourceFile.status === 'converting') &&
          bc.status === 'in-review') ||
        (convertedFile &&
          (convertedFile.status === 'loading-preview' ||
            convertedFile.status === 'converting') &&
          bc.status === 'in-review')
      ) {
        throw new UserInputError(
          'You cannot load preview of the file and status of bookComponent in Review.',
        )
      }

      const publishedVersions = await BookComponent.hasPublishedVersions(
        bc,
        trx,
      )

      const chapter = new Chapter({
        bookComponent: bc,
        transaction: trx,
        publishType:
          publishedVersions.length > 0 ? 'preview-published' : 'preview',
        currentUser: ctx.user,
      })

      await chapter.executeCommand('ingestToPMC')

      return bc
    })
  }

  return bookComponents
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

      return await BookComponent.getFiles()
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
