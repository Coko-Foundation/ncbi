/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')
const uuid = require('uuid')
const { flatten, uniq } = require('lodash')
const FileType = require('file-type')
const concat = require('concat-stream')

const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const {
  Book,
  BookComponent,
  BookComponentVersion,
  BookComponentFile,
  Channel,
  Division,
  File,
  Review,
  User,
} = require('@pubsweet/models')

const {
  BookComponentOrder,
  BookComponentService,
  Chapter,
  DivisionService,
  FileService,
  StreamService,
  PackageCollection,
} = require('../../../services')

const notify = require('../../../services/notify')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const CONVERSION_COMPLETED = 'CONVERSION_COMPLETED'

const getBookComponents = async (_, { bookId }, ctx) => {
  const bookComponent = await BookComponent.query().where({ bookId })
  return bookComponent
}

const getBookComponent = async (_, { id }, ctx) =>
  BookComponent.query().findOne({
    bookComponentVersionId: id,
  })

const createNewPublishedVersion = async (_, { id }, context) => {
  const bookComponent = await BookComponent.query().findOne({ id })

  const chapter = new Chapter(bookComponent)

  return chapter.executeCommand('newVersion')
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
      category: 'supplement',
      fileId: supplementaryFile.id,
      parentId: bookComponentFile.parentId,
      ownerId: context.user,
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

      const {
        fileVersions,
      } = await bookComponent
        .getBookComponentVersions()
        .orderByRaw('file_versions.version_name::int desc')

      if (bookComponent.status === 'loading-preview') {
        throw new UserInputError(
          'You cannot upload file during loading preview.',
          data.body,
        )
      }

      if (
        fileVersions.length > 0 &&
        fileVersions[0].status === 'loading-preview' &&
        bookComponent.status === 'in-review'
      ) {
        throw new UserInputError(
          'You cannot upload file during loading preview of the file and status of bookComponent in Review.',
          data.body,
        )
      }

      const supplementaryFile = await FileService.saveSupplementaryFile(data)

      const parentId = uuid.v4()

      const bookComponentFile = await BookComponent.relatedQuery('files')
        .for(bookComponent)
        .insert({
          bookComponentVersionId: null,
          category: 'supplement',
          fileId: supplementaryFile.id,
          parentId,
          ownerId: context.user,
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
        ownerId: context.user,
      }
    }),
  )
}

const renameSupplementaryFile = async (_, { name, id }, context) => {
  const fileService = await FileService.getFile({ id })
  await fileService.update({ name })
}

const uploadConvertFiles = async (
  _,
  { files, id: bookId, versionName, bookComponentVersionId },
  context,
) => {
  const pubsub = await getPubsub()

  let bookComponent = null

  const dbFileModels = await Promise.all(
    files.map(
      async file =>
        // eslint-disable-next-line no-async-promise-executor
        new Promise(async (resolve, reject) => {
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

          stream.pipe(
            concat(async sourceBuffer => {
              const fileServiceSource = new FileService({
                category: 'source',
                fileSize,
                mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
                name: filename,
                source: sourceBuffer,
              })

              resolve([await fileServiceSource.save()])
            }),
          )
        }),
    ),
  )

  let book = await Book.query().findOne({ id: bookId })

  // eslint-disable-next-line no-plusplus
  for (let i = 0; i < dbFileModels.length; i++) {
    pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
      uploadConvertFileProgress: {
        file: dbFileModels[i][0].name,
        percentage: 100,
        status: 'uploaded',
        total: files.length,
      },
    })

    if (bookComponentVersionId) {
      bookComponent = await BookComponent.query().findOne({
        bookComponentVersionId,
        status: 'new-upload',
      })

      if (bookComponent) {
        const chapter = new Chapter({
          bookComponent,
          fileId: dbFileModels[i][0].id,
          filename: dbFileModels[i][0].name,
        })

        await chapter.executeCommand('overwriteComponent')
      }
    }

    if (!bookComponent) {
      await Chapter.createVersion({
        bookId,
        versionName,
        componentType: 'chapter',
        filename: dbFileModels[i][0].name,
        fileId: dbFileModels[i][0].id,
        ownerId: context.user,
      })
    }
  }

  book = await book.getDivisions()

  let bookComponentsDiv = flatten(
    book.divisions.map(division => division.bookComponents),
  )

  bookComponentsDiv = bookComponentsDiv.slice(0, 50)

  return { ...book, bookComponents: bookComponentsDiv }
}

const submitBookComponents = async (_, { bookComponents }, context) => {
  const pubsub = await getPubsub()

  const component = await BookComponent.query().whereIn('id', bookComponents)

  const { bookId } = component[0]

  const bcFileMapper = {}

  const dbFileModels = await Promise.all(
    component.map(async bc => {
      const file = await File.query().findOne({ id: bc.metadata.fileId })
      bcFileMapper[file.id] = bc.id
      return [file]
    }),
  )

  let book = await Book.query().findOne({ id: bookId })

  const iteration = await PackageCollection.sendForConversion(
    !book.settings.chapterIndependently
      ? 'wholeBookXmlConversion'
      : 'wordConversion',
    dbFileModels,
    {
      domain: book.domain,
      citation_type: book.settings.citationType,
    },
  )

  let msg = await iteration.next()

  while (!msg.done) {
    const data = msg.value

    pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
      uploadConvertFileProgress: {
        file: data.files[0].name,
        percentage: 100,
        status: 'uploaded',
        total: component.length,
      },
    })

    data.bookComponentId = bcFileMapper[data.files[0].id]

    await BookComponent.query()
      .patch({ status: 'converting' })
      .findOne({ id: bcFileMapper[data.files[0].id] })

    msg = await iteration.next()
  }

  await book.updateStatus()

  book = await book.getDivisions()

  let bookComponentsDiv = flatten(
    book.divisions.map(division => division.bookComponents),
  )

  bookComponentsDiv = bookComponentsDiv.slice(0, 50)

  return { ...book, bookComponents: bookComponentsDiv }
}

const updateBookComponent = async (_, { id, input }, ctx) => {
  if (input.metadata) {
    const { metadata } = await BookComponent.query().findById(id)
    input.metadata = { ...metadata, ...input.metadata }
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

  const orderService = new BookComponentOrder(divisionService)
  await orderService.orderBy()

  ctx.connectors.Events.model.notify('BookComponentUpdated', {
    data: bookComponent,
  })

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
  { divisionId, index = 0, ids, partId = null, bookId },
  ctx,
) => {
  // Clear divisions of bookComponents
  const divisions = await Division.query().where({ bookId })

  const divisionBookComponents = divisions.map(division => {
    division.bookComponents = division.bookComponents.filter(
      bc => !ids.includes(bc),
    )

    if (division.id === divisionId && partId === null) {
      division.bookComponents.splice(index, 0, ...ids)
    }

    return { id: division.id, bookComponents: division.bookComponents }
  })

  await Promise.all(
    divisionBookComponents.map(async div => {
      return await Division.query()
        .patch({ bookComponents: div.bookComponents })
        .findOne({ id: div.id })
    }),
  )

  const allBookComponent = await BookComponent.query().where({ bookId })

  const bookComponentsOrder = ids
    .map(id => {
      const bookComponent = allBookComponent.find(
        bc => bc.bookComponents.indexOf(id) >= 0,
      )

      if (bookComponent) {
        bookComponent.bookComponents = bookComponent.bookComponents.filter(
          bc => bc !== id,
        )

        return {
          id: bookComponent.id,
          bookComponents: bookComponent.bookComponents,
        }
      }

      return null
    })
    .filter(bc => bc != null)

  await Promise.all(
    bookComponentsOrder.map(async bc => {
      return await BookComponent.query()
        .patch({ bookComponents: bc.bookComponents })
        .findOne({ id: bc.id })
    }),
  )

  if (partId) {
    const bookPart = await BookComponent.query().findOne({ id: partId })
    bookPart.bookComponents.splice(index, 0, ...ids)

    await BookComponent.query()
      .patch({ bookComponents: uniq(bookPart.bookComponents) })
      .findOne({ id: partId })
  }

  await BookComponent.query().patch({ divisionId }).whereIn('id', ids)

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
      async bc => await bc.newPublishedVersion(ctx.user),
    ),
  )

  ctx.connectors.Events.model.notify('published', {
    data: publishedVersions,
    user: ctx.user,
  })

  publishedVersions.forEach(bc => {
    notify('bookComponentPublished', {
      id: bc.id,
      title: bc.title,
    })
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
    bookComponents.map(async bc => {
      const bookComponent = await BookComponent.query().patchAndFetchById(
        bc.id,
        {
          status: 'pre-published',
        },
      )

      const bcv = await BookComponentVersion.query()
        .findOne({
          bookComponentId: bookComponent.bookComponentVersionId,
        })
        .orderByRaw('book_component_version.version_name::int desc')

      await BookComponentVersion.query().patchAndFetchById(bcv.id, {
        status: 'pre-published',
      })

      return bookComponent
    }),
  )

  ctx.connectors.Events.model.notify('readyToPublish', {
    data: allBookComponentServices,
    user: ctx.user,
  })

  // NOTIFY ready to publish

  return allBookComponentServices
}

const addBookComponent = async (_, { id: bookId, input }, context) => {
  const division = await Division.query().findOne({ bookId, label: 'body' })

  const bookComponent = new BookComponent({
    abstract: input.content,
    bookId,
    componentType: 'part',
    divisionId: division.id,
    metadata: {
      abstract: input.content,
      author: input.metadata.editor,
      title: input.name,
    },
    ownerId: context.user,
    title: input.name,
  })

  const createdBookComponent = await bookComponent.save()

  const divisionService = await DivisionService.getDivision({
    bookId,
    label: 'body',
  })

  await divisionService.addBookComponents([createdBookComponent])

  return createdBookComponent
}

module.exports = {
  BookComponent: {
    async channels(bookComponent, _, ctx) {
      return Channel.query().where({
        bookComponentVersionId: bookComponent.bookComponentVersionId,
      })
    },
    async fileVersions(bookComponent) {
      bookComponent = await new BookComponent(bookComponent)
        .getBookComponentVersions()
        .orderByRaw('file_versions.version_name::int desc')

      bookComponent.fileVersions = Promise.all(
        (bookComponent.fileVersions || []).map(async fv => {
          fv.files = await fv.getFiles({})
          return fv
        }),
      )

      return await bookComponent.fileVersions
    },
    async publishedVersions(bookComponent, _, ctx) {
      return BookComponent.publishedVersions(bookComponent)
    },
    async teams(bookComponent, _, ctx) {
      return ctx.connectors.Team.fetchAll(
        {
          objectId: bookComponent.id,
        },
        ctx,
        { eager: '[members.[user, alias]]' },
      )
    },
    async owner(bookComponent) {
      return User.query().findOne({
        id: bookComponent.ownerId,
      })
    },
    async reviewsFiles(bookComponent, _, ctx) {
      if (bookComponent.componentType === 'part') return []

      return await BookComponent.getFiles({})
        .where({ 'book_component_files.category': 'review' })
        .for([bookComponent.id])
    },
    async reviewsResponse(bookComponent, _, ctx) {
      return (
        (await Review.query().where({
          bookComponentVersionId: bookComponent.bookComponentVersionId,
        })) || []
      )
    },
    async supplementaryFiles(bookComponent, _, ctx) {
      const parentId = bookComponent.parentId
        ? bookComponent.parentId
        : bookComponent.id

      const publishedBookComponents = await BookComponent.query()
        .where({ parentId })
        .orWhere({ id: parentId, parentId: null })

      return await BookComponent.getFiles({})
        .where({ 'book_component_files.category': 'supplement' })
        .for(publishedBookComponents.map(bc => bc.id))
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
    submitBookComponents,
  },
  Query: {
    getBookComponent,
    getBookComponents,
  },
  Subscription: {
    conversionCompleted: {
      resolve: async (bookComponent, _, context) => {
        const bc = new BookComponent(bookComponent)

        return await bc
          .getBookComponentVersions()
          .orderByRaw('file_versions.version_name::int desc')
      },
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${CONVERSION_COMPLETED}.${vars.bookId}`)
      },
    },
    uploadConvertFileProgress: {
      subscribe: async (_, vars, context) => {
        const pubsub = await getPubsub()
        return pubsub.asyncIterator(`${ON_UPLOAD_PROGRESS}.${context.user}`)
      },
    },
  },
}
