/* eslint-disable no-await-in-loop */
/* eslint-disable no-return-await */
/* eslint-disable no-param-reassign */
const uuid = require('uuid')
const { map, groupBy, flatten, uniq } = require('lodash')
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
  Message,
  Review,
} = require('@pubsweet/models')

const {
  BookComponentOrder,
  BookComponentService,
  Chapter,
  DivisionService,
  FileService,
  StreamService,
  WordPackage,
} = require('../../../services')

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
  const chapter = new Chapter({ ...bookComponent })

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
              resolve(await fileServiceSource.save())
            }),
          )
        }),
    ),
  )

  let book = await await Book.query().findOne({ id: bookId })

  const bookComponents = []
  const iteration = await WordPackage.sendforConversion(dbFileModels, {
    domain: book.metadata.book_id,
  })
  let msg = await iteration.next()
  while (!msg.done) {
    const data = msg.value

    pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
      uploadConvertFileProgress: {
        file: data.file.name,
        percentage: 100,
        status: 'uploaded',
        total: files.length,
      },
    })

    const { data: createdBookComponent, action } = await Chapter.createVersion({
      bookId,
      filename: data.file.name,
      fileId: data.file.id,
      ownerId: context.user,
    })

    if (action === 'create') {
      bookComponents.push(createdBookComponent)
    }

    data.bookComponentId = createdBookComponent.id
    msg = await iteration.next()
  }

  const divisions = await Division.query().where({
    bookId,
  })

  const bookComponentPerDivision = groupBy(bookComponents, bc => {
    const division = divisions.find(div =>
      BookComponent.typesPerDivision()[div.label].includes(bc.componentType),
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

  return allBookComponentServices
}

const addBookComponent = async (_, { id: bookId, input }, context) => {
  const bookComponent = new BookComponent({
    abstract: input.content,
    bookId,
    componentType: 'part',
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
      console.log('channels')
      return await Channel.query().where({
        bookComponentVersionId: bookComponent.bookComponentVersionId,
      })
    },
    async divisionId(bookComponent, _, ctx) {
      console.log('divisionId')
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

      console.log('divisionId - end')
      return divisionId
    },
    async fileVersions(bookComponent) {
      console.log('fileVersions')
      bookComponent = await new BookComponent(bookComponent)
        .getBookComponentVersions()
        .orderByRaw('file_versions.version_name::int desc')

      bookComponent.fileVersions = Promise.all(
        (bookComponent.fileVersions || []).map(async fv => {
          fv.files = await fv.getFiles({})
          return fv
        }),
      )

      console.log('fileVersions - end')

      return await bookComponent.fileVersions
    },
    async publishedVersions(bookComponent, _, ctx) {
      console.log('publishedVersions')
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

      console.log('publishedVersions - end')
      return bookComponentModel
    },
    async teams(bookComponent, _, ctx) {
      return await ctx.connectors.Team.fetchAll(
        {
          objectId: bookComponent.id,
        },
        ctx,
        { eager: '[members.[user, alias]]' },
      )
    },
    async reviewsFiles(bookComponent, _, ctx) {
      if (bookComponent.componentType === 'part') return []
      const channel = await Channel.query().findOne({
        bookComponentVersionId: bookComponent.bookComponentVersionId,
      })

      const messages = await Message.query()
        .whereIn('channelId', [channel.id])
        .debug()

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
        .debug()

      return files
    },
    async reviewsResponse(bookComponent, _, ctx) {
      const { fileVersions } = await new BookComponent(bookComponent)
        .getBookComponentVersions()
        .orderByRaw('file_versions.version_name::int desc')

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

      return await BookComponent.getFiles({}).for(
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
