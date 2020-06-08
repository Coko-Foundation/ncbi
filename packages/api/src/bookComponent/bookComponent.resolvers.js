/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const {
  StreamService,
  NcbiConnectionFactory,
  BookComponentService,
} = require('ncbi-data-services')

const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const getBookComponents = async (_, { bookId }, ctx) => {
  const bookComponent = await BookComponent.query().where({ bookId })
  return bookComponent
}

const uploadConvertFiles = async (_, { files, id: bookId }, context) => {
  const pubsub = await getPubsub()

  return Promise.all(
    files.map(async file => {
      const { fileSize } = file
      const { stream, filename } = await file.data

      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: filename,
          percentage: 1,
          status: 'uploading',
          total: files.length,
        },
      })
      /* Save File to Database */
      const model = await StreamService.fileToDatabase(
        { filename, fileSize, stream },
        {
          uploadProgress: percentage => {
            pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
              uploadConvertFileProgress: {
                file: filename,
                percentage,
                status: percentage === 100 ? 'uploaded' : 'uploading',
                total: files.length,
              },
            })
          },
        },
      )

      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: filename,
          percentage: 100,
          status: 'converting',
          total: files.length,
        },
      })

      /* Send Stream File to NCBI */
      NcbiConnectionFactory.SendWordFile(model.source, model.name, {
        finish: () => {
          pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
            uploadConvertFileProgress: {
              file: filename,
              percentage: 100,
              status: 'converted',
              total: files.length,
            },
          })
        },
      })

      /* Create First BookComponent */
      const bookService = await BookComponentService.create({
        bookId,
        files: [model.id],
        title: model.name,
      })

      return bookService.model
    }),
  )
}

const updateBookComponent = async (_, { id, input }, ctx) => {
  const book = await BookComponent.query()
    .patch(input)
    .where('id', '=', id)
    .returning('*')
    .debug()

  return book[0]
}

module.exports = {
  Mutation: {
    updateBookComponent,
    uploadConvertFiles,
  },
  Query: {
    getBookComponents,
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
  Subscription: {
    uploadConvertFileProgress: {
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${ON_UPLOAD_PROGRESS}.${context.user}`)
      },
    },
  },
}
