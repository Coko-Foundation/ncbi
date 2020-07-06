/* eslint-disable camelcase */
/* eslint-disable no-return-await */
/* eslint-disable arrow-body-style */
/* eslint-disable no-param-reassign */
// const pubsweetServer = require('pubsweet-server')
const pick = require('lodash/pick')
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const {
  StreamService,
  NcbiConnectionFactory,
  FileService,
  BookPart,
} = require('ncbi-data-services')

const { model: FileVersion } = require('ncbi-data-model/src/fileVersion')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const uploadFileVersion = async (_, { file, id }, ctx) => {
  const pubsub = await getPubsub()

  const { fileSize } = file
  const { stream, filename } = await file.data

  /* Save File to Database */
  const data = await StreamService.fileToDatabase(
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

  const {
    fileConvertedSaved: converted,
    fileSourceSaved: source,
  } = await FileService.saveSourceConvertedFile(data)

  /* Send Stream File to NCBI */
  NcbiConnectionFactory.SendWordFile(source.source, source.name, {
    finish: () => {
      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${ctx.user}`, {
        uploadConvertFileProgress: {
          file: source.name,
          percentage: 100,
          status: 'converted',
          total: 1,
        },
      })
    },
  })

  const bookComponent = await BookComponent.query().findOne({ id })

  const currentFileVersion = await FileVersion.query()
    .findOne({
      bookComponentId: id,
    })
    .orderBy('created', 'desc')
    .debug()

  let fileObject = {
    bookComponentId: id,
    bookId: bookComponent.bookId,
    files: [source.id, converted.id],
    versionName: currentFileVersion
      ? (Number.parseInt(currentFileVersion.versionName, 10) + 1).toString()
      : '1',
  }
  try {
    const {
      metadata: {
        abstract,
        title,
        date_created,
        date_updated,
        ...restMetadata
      },
    } = new BookPart(converted.source)

    fileObject = Object.assign(
      fileObject,
      { abstract, title },
      {
        metadata: {
          ...restMetadata,
          book_component_id: id,
          date_created: await date_created,
          date_updated: await date_updated,
        },
      },
    )
  } catch (error) {
    fileObject = Object.assign(fileObject, { title: converted.name })
  }

  const modelFileVersion = new FileVersion(fileObject)
  const latestFileVersion = await modelFileVersion.save()

  /* Update also BookComponent */
  await BookComponent.query()
    .patch(pick(latestFileVersion, ['title', 'abstract', 'metadata']))
    .findById(id)

  return {
    convertedFile: converted.name,
    convertedFileId: converted.id,
    created: latestFileVersion.created,
    id: latestFileVersion.id,
    bookComponentId: latestFileVersion.bookComponentId,
    title: latestFileVersion.title,
    abstract: latestFileVersion.abstract,
    metadata: latestFileVersion.metadata,
    sourceFile: source.name,
    sourceFileId: source.id,
    status: 'preview',
    versionName: latestFileVersion.versionName,
  }
}

module.exports = {
  Mutation: {
    uploadFileVersion,
  },
}
