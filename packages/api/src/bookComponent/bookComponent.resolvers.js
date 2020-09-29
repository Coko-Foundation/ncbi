/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const uuid = require('uuid')
const { map, groupBy, flatten, uniq } = require('lodash')
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const {
  StreamService,
  // NcbiConnectionFactory,
  BookService,
  WordPackage,
  BookComponentService,
  FileService,
  DivisionService,
} = require('ncbi-data-services')

const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')
const { model: Book } = require('ncbi-data-model/src/book')
const { model: Review } = require('ncbi-data-model/src/review')
const {
  models: [{ model: Channel }],
} = require('ncbi-data-model/src/channel')
const { model: Message } = require('ncbi-data-model/src/message')
const { model: Division } = require('ncbi-data-model/src/division')
const BookComponentFile = require('ncbi-data-model/src/bookComponentFile/bookComponentFile')
const File = require('ncbi-data-model/src/file/file')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const getBookComponents = async (_, { bookId }, ctx) => {
  const bookComponent = await BookComponent.query().where({ bookId })
  return bookComponent
}
const getBookComponent = async (_, { id }, ctx) => {
  // eslint-disable-next-line no-return-await
  let bookComponent = await BookComponent.query().findOne({
    bookComponentVersionId: id,
  })

  bookComponent = await bookComponent
    .getBookComponentVersions()
    .orderByRaw('file_versions.version_name::int desc')

  const teams = await ctx.connectors.Team.fetchAll(
    {
      objectId: bookComponent.id,
    },
    ctx,
    { eager: '[members.[user, alias]]' },
  )

  return Object.assign({}, bookComponent, {
    teams,
  })
}

const createNewPublishedVersion = async (_, { id }, context) => {
  const bookComponentService = await BookComponentService.getBookComponent({
    id,
  })
  const { model } = await BookComponentService.CreateNewVersion(
    bookComponentService,
    context.user,
  )
  return model
}

const uploadReplaceSupplementaryFile = async (_, { file, id }, context) => {
  const pubsub = await getPubsub()
  const { fileSize } = file
  const { stream, filename } = await file.data

  /* Save File to Database */
  const data = await StreamService.fileToDatabase(
    { filename, fileSize, stream },
    {
      uploadProgress: percentage => {
        pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
          uploadConvertFileProgress: {
            file: filename,
            percentage,
            status: percentage === 100 ? 'uploaded' : 'uploading',
          },
        })
      },
    },
  )

  const supplementaryFile = await FileService.saveSupplementaryFile(data)
  const bookComponentFile = await BookComponentFile.query().findOne({ id })

  const newBookComponentFile = await BookComponentFile.query()
    .insert({
      bookComponentId: bookComponentFile.bookComponentId,
      bookComponentVersionId: null,
      category: 'supplementary',
      fileId: supplementaryFile.id,
      parentId: bookComponentFile.parentId,
      versionName: (
        Number.parseInt(bookComponentFile.versionName, 10) + 1
      ).toString(),
    })
    .returning('*')

  return {
    bcfId: newBookComponentFile.id,
    created: supplementaryFile.created,
    id: supplementaryFile.id,
    mimeType: supplementaryFile.mimeType,
    name: supplementaryFile.name,
    parentId: bookComponentFile.parentId,
    updated: supplementaryFile.updated,
    versionName: newBookComponentFile.versionName,
  }
}

const deleteSupplementaryFile = async (_, { versionName, parentId }) => {
  const deletedBookComponentFile = await BookComponentFile.query()
    .skipUndefined()
    .delete()
    .where({
      parentId,
      versionName,
    })
    .returning('*')

  Promise.all(
    deletedBookComponentFile.map(
      async deleted => await File.query().deleteById(deleted.fileId),
    ),
  )
}

const uploadSupplementaryFile = async (_, { files, id }, context) => {
  const pubsub = await getPubsub()
  const dbModels = await Promise.all(
    files.map(async file => {
      const { fileSize } = file
      const { stream, filename } = await file.data

      /* Save File to Database */
      return await StreamService.fileToDatabase(
        { filename, fileSize, stream },
        {
          uploadProgress: percentage => {
            pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
              uploadConvertFileProgress: {
                file: filename,
                percentage,
                status: percentage === 100 ? 'uploaded' : 'uploading',
              },
            })
          },
        },
      )
    }),
  )

  return await Promise.all(
    dbModels.map(async data => {
      const bookComponent = await BookComponent.query().findOne({ id })
      const supplementaryFile = await FileService.saveSupplementaryFile(data)

      const parentId = uuid.v4()
      const bookComponentFile = await BookComponent.relatedQuery('files')
        .for(bookComponent)
        .insert({
          bookComponentVersionId: null,
          category: 'supplementary',
          fileId: supplementaryFile.id,
          parentId,
          versionName: '1',
        })

      return {
        bcfId: bookComponentFile.id,
        created: supplementaryFile.created,
        id: supplementaryFile.id,
        mimeType: supplementaryFile.mimeType,
        name: supplementaryFile.name,
        parentId,
        updated: supplementaryFile.updated,
        versionName: 1,
      }
    }),
  )
}

const renameSupplementaryFile = async (_, { name, id }, context) => {
  const fileService = await FileService.getFile({ id })
  await fileService.update({ name })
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
              finish: async data => {
                const {
                  fileServiceConverted,
                  fileServiceSource,
                  fileServiceSupport,
                  fileServiceImage,
                } = await FileService.saveSourceConvertedFile(data)

                resolve({
                  converted: fileServiceConverted,
                  images: fileServiceImage,
                  source: fileServiceSource,
                  supportFiles: fileServiceSupport,
                })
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

  const wordPackages = await WordPackage.sendforConversion(
    dbModels.map(({ source: { model: sourceFile } }) => sourceFile),
  )

  const bookComponents = await Promise.all(
    wordPackages.map(async pkg => {
      pkg.file = {
        bookComponentId: null,
        category: pkg.file.category,
        fileId: pkg.file.id,
      }

      const data = {
        bookId,
        files: [pkg.file],
        jobId: pkg.job_id,
        metadata: { filename: pkg.file.name },
        title: 'Untitled',
      }
      return await BookComponentService.CreateNewVersion(data, context.user)
    }),
  )

  const divisions = await Division.query().where({
    bookId,
  })

  const bookComponentPerDivision = groupBy(bookComponents, bc => {
    const division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(
        bc.model.componentType,
      ),
    )
    return division.id
  })

  await Promise.all(
    map(bookComponentPerDivision, async (key, value) => {
      const divisionService = new DivisionService(
        divisions.find(div => div.id === value),
      )
      await divisionService.addBookComponents(key)

      return flatten(value)
    }),
  )

  const bookService = await BookService.getBook({ id: bookId })
  return bookService.model
}

// const uploadConvertFiles1 = async (_, { files, id: bookId }, context) => {
//   const pubsub = await getPubsub()

//   const dbModels = await Promise.all(
//     files.map(
//       async file =>
//         new Promise(async (resolve, reject) => {
//           const { fileSize } = file
//           const { stream, filename } = await file.data

//           /* Save File to Database */
//           StreamService.fileToDatabase(
//             { filename, fileSize, stream },
//             {
//               finish: async data => {
//                 const {
//                   fileServiceConverted,
//                   fileServiceSource,
//                   fileServiceSupport,
//                   fileServiceImage,
//                 } = await FileService.saveSourceConvertedFile(data)

//                 resolve({
//                   converted: fileServiceConverted,
//                   images: fileServiceImage,
//                   source: fileServiceSource,
//                   supportFiles: fileServiceSupport,
//                 })
//               },
//               uploadProgress: percentage => {
//                 pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
//                   uploadConvertFileProgress: {
//                     file: filename,
//                     percentage,
//                     status: percentage === 100 ? 'uploaded' : 'uploading',
//                     total: files.length,
//                   },
//                 })
//               },
//             },
//           )
//         }),
//     ),
//   )

//   const bookComponents = await Promise.all(
//     dbModels.map(
//       async ({
//         converted,
//         source: { model: sourceFile },
//         supportFiles,
//         images,
//       }) => {
//         const { model: convertedFile } = converted
//         pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
//           uploadConvertFileProgress: {
//             file: sourceFile.name,
//             percentage: 80,
//             status: 'converting',
//             total: files.length,
//           },
//         })
//         /* Send Stream File to NCBI */
//         NcbiConnectionFactory.SendWordFile(sourceFile.source, sourceFile.name, {
//           finish: () => {
//             pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
//               uploadConvertFileProgress: {
//                 file: sourceFile.name,
//                 percentage: 100,
//                 status: 'converted',
//                 total: files.length,
//               },
//             })
//           },
//         })

//         const filesModel = [
//           {
//             bookComponentId: null,
//             category: 'converted',
//             fileId: convertedFile.id,
//           },
//           {
//             bookComponentId: null,
//             category: 'source',
//             fileId: sourceFile.id,
//           },
//           ...supportFiles.map(support => ({
//             bookComponentId: null,
//             category: support.category,
//             fileId: support.id,
//           })),
//           ...images.map(image => ({
//             bookComponentId: null,
//             category: image.category,
//             fileId: image.id,
//           })),
//         ]

//         const parsedData = await converted.parseXML()
//         if (parsedData) {
//           return await BookComponentService.CreateNewVersion(
//             {
//               abstract: parsedData.metadata.abstract,
//               bookId,
//               componentType: parsedData.type,
//               files: filesModel,
//               metadata: {
//                 ...parsedData.metadata,
//                 book_component_id: parsedData.id,
//                 date_created: await parsedData.metadata.date_created,
//                 date_updated: await parsedData.metadata.date_updated,
//                 filename: sourceFile.name,
//                 section_titles: (
//                   (parsedData.body || parsedData.namedBookPartBody || {})
//                     .section || []
//                 ).map(sec => sec.title),
//               },
//               title: parsedData.metadata.title,
//             },
//             context.user,
//           )
//         }
//         return await BookComponentService.CreateNewVersion(
//           {
//             bookId,
//             files: filesModel,
//             metadata: {
//               filename: sourceFile.name,
//             },
//             title: sourceFile.name,
//           },
//           context.user,
//         )
//       },
//     ),
//   )

//   const divisions = await Division.query().where({
//     bookId,
//   })

//   const bookComponentPerDivision = groupBy(bookComponents, bc => {
//     const division = divisions.find(div =>
//       BookComponent.typesPerDivision()[div.label].includes(
//         bc.model.componentType,
//       ),
//     )
//     return division.id
//   })

//   await Promise.all(
//     map(bookComponentPerDivision, async (key, value) => {
//       const divisionService = new DivisionService(
//         divisions.find(div => div.id === value),
//       )
//       await divisionService.addBookComponents(key)

//       return flatten(value)
//     }),
//   )

//   const bookService = await BookService.getBook({ id: bookId })
//   return bookService.model
// }

const updateBookComponent = async (_, { id, input }, ctx) => {
  if (input.metadata) {
    const { metadata } = await BookComponent.query().findById(id)
    input.metadata = Object.assign({}, metadata, input.metadata)
  }
  const bookComponent = await BookComponent.query().patchAndFetchById(id, input)

  const updatedBookComponent = await bookComponent
    .getBookComponentVersions()
    .orderByRaw('file_versions.version_name::int desc')

  // if update bookComponent date created and dated updated needs to reorder bookComponents
  const divisionService = await DivisionService.getDivision({
    bookId: updatedBookComponent.bookId,
    label: 'body',
  })

  await divisionService.orderDivisionBy()

  return updatedBookComponent
}

const updateBookComponents = async (_, { bookComponents }, ctx) =>
  await Promise.all(
    bookComponents.map(async component => {
      const { id, ...updateFields } = component
      const book = await BookComponent.query()
        .patch(updateFields)
        .findOne({ id })
        .returning('*')

      return book
    }),
  )

const updateBookComponentOrder = async (
  _,
  { divisionId, index = 0, ids, partId, bookId },
  ctx,
) => {
  // Clear divisions of bookComponents
  const divisions = await Division.query().where({ bookId })

  await Promise.all(
    ids.map(async id => {
      divisions.forEach(async division => {
        division.bookComponents = division.bookComponents.filter(
          bc => bc !== id,
        )
        if (division.id === divisionId) {
          division.bookComponents.splice(index, 0, id)
        }

        await Division.query()
          .patch({ bookComponents: division.bookComponents })
          .findOne({ id: division.id })
      })

      // Clear bookComponents of bookComponents
      const bookComponent = (
        await BookComponent.query().where({ bookId })
      ).find(bc => bc.bookComponents.indexOf(id) >= 0)

      if (bookComponent) {
        bookComponent.bookComponents = bookComponent.bookComponents.filter(
          bc => bc !== id,
        )

        await BookComponent.query()
          .patch({ bookComponents: bookComponent.bookComponents })
          .findOne({ id: bookComponent.id })
      }
    }),
  )
  if (partId) {
    const bookPart = await BookComponent.query().findOne({ id: partId })
    bookPart.bookComponents.splice(index, 0, ...ids)
    await BookComponent.query()
      .patch({ bookComponents: uniq(bookPart.bookComponents) })
      .findOne({ id: partId })
  }

  const book = await Book.query().findOne({ id: bookId })
  return book
}

const publishBookComponents = async (_, { bookComponent }, ctx) => {
  const allBookComponentServices = await Promise.all(
    bookComponent.map(async bc =>
      BookComponentService.getBookComponent({
        id: bc.id,
      }),
    ),
  )

  const publishedVersions = await Promise.all(
    allBookComponentServices.map(
      async bc =>
        await bc.newPublishedVersion(
          bookComponent.find(bcs => bcs.id === bc.model.id).type !== 'new',
          ctx.user,
        ),
    ),
  )

  ctx.connectors.Events.model.notify('published', {
    data: publishedVersions,
    user: ctx.user,
  })

  return publishedVersions.map(async publish => {
    const bc = await publish
      .getBookComponentVersions()
      .orderByRaw('file_versions.version_name::int desc')

    return {
      current: bc,
    }
  })
}

const readyToPublishComponents = async (_, { bookComponents }, ctx) => {
  const allBookComponentServices = await Promise.all(
    bookComponents.map(
      async bc =>
        await BookComponent.query()
          .patchAndFetchById(bc.id, {
            status: 'pre-published',
          })
          .returning('*'),
    ),
  )

  ctx.connectors.Events.model.notify('readyToPublish', {
    data: allBookComponentServices,
    user: ctx.user,
  })

  return allBookComponentServices
}

const addBookComponent = async (_, { id: bookId, input }, context) => {
  const bookCompService = await BookComponentService.create(
    {
      abstract: input.content,
      bookId,
      componentType: 'part',
      metadata: {
        abstract: input.content,
        title: input.name,
      },
      title: input.name,
    },
    context.user,
  )
  const divisionService = await DivisionService.getDivision({
    bookId,
    label: 'body',
  })
  await divisionService.addBookComponents([bookCompService])

  return bookCompService.model
}

module.exports = {
  BookComponent: {
    async channels(bookComponent, _, ctx) {
      return await Channel.query().where({
        bookComponentVersionId: bookComponent.bookComponentVersionId,
      })
    },
    async divisionId(bookComponent, _, ctx) {
      let divisionId = 0
      const id = bookComponent.parentId
        ? bookComponent.parentId
        : bookComponent.id

      const divisions = await Division.query().where({
        bookId: bookComponent.bookId,
      })

      divisions.forEach(div => {
        if (div.bookComponents.find(bc => bc === id)) {
          divisionId = div.id
        }
      })

      return divisionId
    },
    async fileVersions(bookComponent) {
      bookComponent.fileVersions = Promise.all(
        (bookComponent.fileVersions || []).map(async fv => {
          fv.files = await fv.getFiles().debug()
          return fv
        }),
      )
      return await bookComponent.fileVersions
    },
    async publishedVersions(bookComponent, _, ctx) {
      const parentId = bookComponent.parentId
        ? bookComponent.parentId
        : bookComponent.id

      const bookComponentModel = await BookComponent.query()
        .where({
          parentId,
        })
        .orWhere({
          id: parentId,
          parentId: null,
        })
        .orderByRaw('book_component.version_name::int asc')
      return bookComponentModel
    },
    async reviewsFiles(bookComponent, _, ctx) {
      const channel = await Channel.query().findOne({
        bookComponentVersionId: bookComponent.bookComponentVersionId,
      })

      const messages = await Message.query().whereIn('channelId', [channel.id])

      const files = await File.query()
        .select([
          'files.id',
          'files.created',
          'files.updated',
          'files.fileSize',
          'files.mimeType',
          'files.name',
          'files.category',
        ])
        .whereIn('id', flatten(messages.map(message => message.files)))

      return files
    },
    async reviewsResponse(bookComponent, _, ctx) {
      const fileVersions = await bookComponent.fileVersions

      return fileVersions.length > 0 && fileVersions[0].bookComponentId
        ? await Review.query().where({
            bookComponentVersionId: fileVersions[0].bookComponentId,
            fileVersionId: fileVersions[0].id,
          })
        : []
    },
    async supplementaryFiles(bookComponent, _, ctx) {
      const parentId = bookComponent.parentId
        ? bookComponent.parentId
        : bookComponent.id

      const publishedBookComponents = await BookComponent.query()
        .where({ parentId })
        .orWhere({ id: parentId, parentId: null })

      return await BookComponent.getFiles().for(
        publishedBookComponents.map(bc => bc.id),
      )
    },
  },
  Mutation: {
    addBookComponent,
    createNewPublishedVersion,
    deleteSupplementaryFile,
    publishBookComponents,
    readyToPublishComponents,
    renameSupplementaryFile,
    updateBookComponent,
    updateBookComponentOrder,
    updateBookComponents,
    uploadConvertFiles,
    uploadReplaceSupplementaryFile,
    uploadSupplementaryFile,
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
