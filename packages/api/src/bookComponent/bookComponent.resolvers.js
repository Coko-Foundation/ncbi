/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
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
const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')

const { model: Division } = require('ncbi-data-model/src/division')

const { model: File } = require('ncbi-data-model/src/file')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const getBookComponents = async (_, { bookId }, ctx) => {
  const bookComponent = await BookComponent.query().where({ bookId })
  return bookComponent
}
const getBookComponent = async (_, { id }, ctx) => {
  // eslint-disable-next-line no-return-await
  return await BookComponent.query().findOne({ id })
}

const uploadConvertFiles = async (_, { files, id: bookId }, context) => {
  const pubsub = await getPubsub()

  const dbModels = await Promise.all(
    files.map(
      async file =>
        new Promise(async (resolve, reject) => {
          const { fileSize } = file
          const { stream, filename } = await file.data

          /* Save File to Database */
          StreamService.fileToDatabase(
            { filename, fileSize, stream },
            {
              finish: data => {
                resolve({ data })
              },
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
        }),
    ),
  )

  const divisions = await Division.query().where({
    bookId,
  })
  const bookComponents = await Promise.all(
    dbModels.map(async ({ data: { converted, source } }) => {
      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: source.name,
          percentage: 100,
          status: 'converting',
          total: files.length,
        },
      })
      /* Send Stream File to NCBI */
      NcbiConnectionFactory.SendWordFile(source.source, source.name, {
        finish: () => {
          pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
            uploadConvertFileProgress: {
              file: source.name,
              percentage: 100,
              status: 'converted',
              total: files.length,
            },
          })
        },
      })

      /* Create First BookComponent */
      const bookComponent = new BookComponent({
        bookId,
        divisionId: divisions.find(div => div.label === 'body').id,
        files: [source.id, converted.id],
        title: source.name,
        versionName: '1',
      })

      return await bookComponent.save()
    }),
  )

  bookComponents.map(async component => {
    const division = divisions.find(div => div.id === component.divisionId)
    division.bookComponents.push(component.id)
    await Division.query()
      .patch({ bookComponents: division.bookComponents })
      .findById(component.divisionId)
  })

  return bookComponents
}

const updateBookComponent = async (_, { id, input }, ctx) => {
  const book = await BookComponent.query()
    .patch(input)
    .where('id', '=', id)
    .returning('*')
    .debug()

  return book[0]
}

const uploadBookComponentVersion = async (_, { file, id }, ctx) => {
  const pubsub = await getPubsub()

  const { fileSize } = file
  const { stream, filename } = await file.data
  /* Save File to Database */

  const { source, converted } = await StreamService.fileToDatabase(
    { filename, fileSize, stream },
    {
      uploadProgress: percentage => {
        pubsub.publish(`${ON_UPLOAD_PROGRESS}.${ctx.user}`, {
          uploadConvertFileProgress: {
            file: filename,
            percentage,
            status: percentage === 100 ? 'uploaded' : 'uploading',
          },
        })
      },
    },
  )

  /* Create First BookComponent */

  const service = await BookComponentService.getBookComponent({ id })

  const bookService = await BookComponentService.createNewVersion(
    {
      files: [source.id, converted.id],
      title: source.name,
    },
    service,
  )

  return bookService.model
}

module.exports = {
  BookComponent: {
    async files(bookComponent, _, ctx) {
      const currentFileVersion = await BookComponent.query().findOne({
        id: bookComponent.id,
      })

      const otherFileVersion = await BookComponentVersion.query().where({
        bookComponentId: bookComponent.id,
      })

      const allBookComponentVersions = [currentFileVersion].concat(
        otherFileVersion,
      )
      let fileIds = []
      allBookComponentVersions.forEach(f => {
        fileIds = fileIds.concat(f.files)
      })

      let fileVersion = await File.query()
        .select('id', 'created', 'name', 'category')
        .whereIn('id', fileIds)
        .andWhere(querybuilder => {
          querybuilder
            .where('category', 'source')
            .orWhere('category', 'converted')
        })

      fileVersion = Object.assign(
        {},
        ...fileVersion.map(item => ({ [item.id]: item })),
      )

      return allBookComponentVersions.map(bc => {
        let sourceFile = {}
        let convertedFile = {}
        bc.files.forEach(bcf => {
          if (fileVersion[bcf].category === 'source') {
            sourceFile = fileVersion[bcf]
          } else {
            convertedFile = fileVersion[bcf]
          }
        })

        return {
          convertedFile: convertedFile.name,
          created: sourceFile.created,
          id: bc.id,
          sourceFile: sourceFile.name,
          status: true,
          versionName: bc.versionName,
        }
      })
    },
  },
  Mutation: {
    updateBookComponent,
    uploadBookComponentVersion,
    uploadConvertFiles,
  },
  Query: {
    getBookComponent,
    getBookComponents,
  },
  Subscription: {
    uploadConvertFileProgress: {
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${ON_UPLOAD_PROGRESS}.${context.user}`)
      },
    },
  },
}
