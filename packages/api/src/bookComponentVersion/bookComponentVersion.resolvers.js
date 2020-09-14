/* eslint-disable camelcase */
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
  // NcbiConnectionFactory,
  FileService,
  BookComponentService,
  DivisionService,
} = require('ncbi-data-services')

const {
  model: BookComponentVersion,
} = require('ncbi-data-model/src/bookComponentVersion')

const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const uploadFileVersion = async (_, { file, id }, context) => {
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

  const {
    fileServiceConverted: converted,
    fileServiceSource: source,
    fileServiceSupport: supportFiles,
    fileServiceImage: images,
  } = await FileService.saveSourceConvertedFile(data)

  /* Send Stream File to NCBI */
  // try {
  // NcbiConnectionFactory.SendWordFile(source.model.source, source.model.name, {
  //   finish: () => {
  //     pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
  //       uploadConvertFileProgress: {
  //         file: source.model.name,
  //         percentage: 100,
  //         status: 'converted',
  //         total: 1,
  //       },
  //     })
  //   },
  // })
  // } catch (e) {
  //   pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
  //     uploadConvertFileProgress: {
  //       file: source.model.name,
  //       percentage: 100,
  //       status: 'converted',
  //       total: 1,
  //     },
  //   })
  // }

  pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
    uploadConvertFileProgress: {
      file: source.model.name,
      percentage: 100,
      status: 'converted',
      total: 1,
    },
  })

  const bookComponent = await BookComponent.query()
    .findOne({
      bookComponentVersionId: id,
    })
    .orderBy('created', 'desc')

  const filesModel = [
    {
      bookComponentId: null,
      category: 'converted',
      fileId: converted.model.id,
    },
    {
      bookComponentId: null,
      category: 'source',
      fileId: source.model.id,
    },
    ...supportFiles.map(support => ({
      bookComponentId: null,
      category: support.category,
      fileId: support.id,
    })),
    ...images.map(image => ({
      bookComponentId: null,
      category: image.category,
      fileId: image.id,
    })),
  ]

  const parsedData = await converted.parseXML()

  if (parsedData) {
    await BookComponentService.CreateNewVersion({
      abstract: parsedData.metadata.abstract,
      bookComponentId: bookComponent.bookComponentId,
      bookId: bookComponent.bookId,
      componentType: parsedData.type,
      files: filesModel,
      metadata: {
        ...parsedData.metadata,
        book_component_id: parsedData.id,
        date_created: await parsedData.metadata.date_created,
        date_updated: await parsedData.metadata.date_updated,
        filename: source.model.name,
        section_titles: (
          (parsedData.body || parsedData.namedBookPartBody || {}).section || []
        ).map(sec => sec.title),
      },
      title: parsedData.metadata.title,
    })
  } else {
    await BookComponentService.CreateNewVersion(
      {
        bookComponentId: bookComponent.bookComponentId,
        bookId: bookComponent.bookId,
        files: filesModel,
        metadata: {
          filename: source.model.name,
        },
        title: source.model.name,
      },
      context.user,
    )
  }

  const divisionService = await DivisionService.getDivision({
    bookId: bookComponent.bookId,
    label: 'body',
  })

  await divisionService.orderDivisionBy()

  const bookComponentVersionResult = await BookComponentVersion.query()
    .findOne({
      bookComponentId: id,
    })
    .orderBy('created', 'desc')

  bookComponentVersionResult.files = await bookComponentVersionResult.getFiles()

  context.connectors.Events.model.notify('newFileVersion', {
    data: [bookComponentVersionResult],
    user: context.user,
  })

  return bookComponentVersionResult
}

module.exports = {
  BookComponentVersion: {
    async convertedFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(
        file => file.category === 'converted',
      )
    },
    async images(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter(file => file.category === 'image')
        .map(file => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
    async sourceFile(bookComponentVersion, _, ctx) {
      return bookComponentVersion.files.find(file => file.category === 'source')
    },
    async supportFiles(bookComponentVersion, _, ctx) {
      const bookComponentVersionModel = new BookComponentVersion(
        bookComponentVersion,
      )

      return bookComponentVersion.files
        .filter(file => file.category === 'support')
        .map(file => ({
          ...file,
          versionName: bookComponentVersionModel.versionName,
        }))
    },
  },
  Mutation: {
    uploadFileVersion,
  },
}
