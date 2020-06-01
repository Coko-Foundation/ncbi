// const pubsweetServer = require('pubsweet-server')
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const { StreamService, NcbiConnectionFactory } = require('ncbi-data-services')

const { ON_UPLOAD_PROGRESS } = asyncIterators

// const { pubsubManager } = pubsweetServer

// const getBookComponent = async (_, { id }, ctx) => {
//   const bookComponent = await BookComponent.findById(id)
//   if (!bookComponent) {
//     throw new Error(`Book Component with id: ${id} does not exist`)
//   }
//   return bookComponent
// }

const ingestWordFile = async (_, { files, fileSize = 1 }, context) => {
  const pubsub = await getPubsub()

  return Promise.all(
    files.map(async file => {
      const { stream, filename } = await file
      const model = await StreamService.fileToDatabase(
        { filename, fileSize, stream },
        {
          uploadProgress: data => {
            pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, data)
          },
        },
      )

      await NcbiConnectionFactory.SendWordFile(model.source, model.name)
      return model
    }),
  )
}

module.exports = {
  Mutation: {
    ingestWordFile,
  },
  Query: {
    // getBookComponent,
  },
  // BookComponent: {
  //   async title(bookComponent, _, ctx) {
  //     const { title } = bookComponent
  //     if (!title) {
  //       const bookComponentTranslation = await BookComponentTranslation.query()
  //         .where('bookComponentId', bookComponent.id)
  //         .andWhere('languageIso', 'en')
  //       title = bookComponentTranslation[0].title
  //     }
  //     return title
  //   },
  //   async divisionType(bookComponent, _, ctx) {
  //     // console.log('in here')
  //     const division = await Division.findById(bookComponent.divisionId)
  //     // console.log('division', division)
  //     return division.label
  //   },
  //   async divisionId(bookComponent, _, ctx) {
  //     return bookComponent.divisionId
  //   },
  //   async content(bookComponent, _, ctx) {
  //     const bookComponentTranslation = await BookComponentTranslation.query()
  //       .where('bookComponentId', bookComponent.id)
  //       .andWhere('languageIso', 'en')
  //     return bookComponentTranslation[0].content
  //   },
  // },
  // Subscription: {
  //   bookComponentAdded: {
  //     subscribe: async () => {
  //       const pubsub = await pubsubManager.getPubsub()
  //       return pubsub.asyncIterator(BOOK_COMPONENT_ADDED)
  //     },
  //   },
  // },
}
