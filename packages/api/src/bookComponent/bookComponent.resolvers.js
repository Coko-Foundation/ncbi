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
const { model: FileVersion } = require('ncbi-data-model/src/fileVersion')

const { model: Division } = require('ncbi-data-model/src/division')

const { model: File } = require('ncbi-data-model/src/file')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const getBookComponents = async (_, { bookId }, ctx) => {
  const bookComponent = await BookComponent.query().where({ bookId })
  return bookComponent
}
const getBookComponent = async (_, { id }, ctx) => {
  // eslint-disable-next-line no-return-await
  const bookComponent = await BookComponent.query().findOne({ id })

  // find Division of BookComponent
  const divisions = await Division.query().where({
    bookId: bookComponent.bookId,
  })

  divisions.forEach(division => {
    if (division.bookComponents.find(bookComponent.id)) {
      bookComponent.divisionId = division.id
    }
  })
  return bookComponent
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
        files: [source.id, converted.id],
        title: source.name,
        versionName: '1',
      })

      /* Create First FileVersion */
      const fileVersion = new FileVersion({
        bookId,
        files: [source.id, converted.id],
        title: source.name,
        versionName: '1',
      })
      fileVersion.save()

      return await bookComponent.save()
    }),
  )

  const divisions = await Division.query().where({
    bookId,
  })

  bookComponents.map(async component => {
    const division = divisions.find(div => div.label === 'body')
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
    .findOne({ id })
    .returning('*')
    .debug()

  return book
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

const updateBookComponentOrder = async (
  _,
  { bookComponentOrder, nextDivisionId, prevDivisionId, bookComponentId },
  ctx,
) => {
  await Division.query()
    .patch({ bookComponents: bookComponentOrder })
    .findOne({ id: nextDivisionId })
  if (nextDivisionId !== prevDivisionId) {
    const { bookComponents } = await Division.query()
      .findOne({
        id: prevDivisionId,
      })
      .debug()
    const newBookComponents = bookComponents.filter(
      bc => bc !== bookComponentId,
    )
    await Division.query()
      .patch({ bookComponents: newBookComponents })
      .findOne({ id: prevDivisionId })
      .debug()
  }
}

module.exports = {
  BookComponent: {
    async files(bookComponent, _, ctx) {
      const allBookComponentVersions = await FileVersion.query().where({
        bookComponentId: bookComponent.id,
      })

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
    updateBookComponentOrder,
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
