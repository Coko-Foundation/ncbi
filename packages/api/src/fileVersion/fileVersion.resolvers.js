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
  FileService,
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

  /* Update Current BookComponent Version */
  await BookComponent.query()
    .patch({
      files: [source.id, converted.id],
      title: source.name,
    })
    .findById(id)

  /* Copy it to file Version */
  const currentFileVersion = await FileVersion.query()
    .findOne({
      bookComponentId: id,
    })
    .orderBy('created', 'desc')
    .debug()

  const modelFileVersion = new FileVersion(currentFileVersion)
  modelFileVersion.bookComponentId = id
  modelFileVersion.type = 'fileVersion'
  modelFileVersion.files = [source.id, converted.id]
  modelFileVersion.title = source.name
  modelFileVersion.versionName = (
    Number.parseInt(currentFileVersion.versionName, 10) + 1
  ).toString()
  delete modelFileVersion.updated
  delete modelFileVersion.created
  delete modelFileVersion.id

  const latestFileVersion = await modelFileVersion.save()

  return {
    convertedFile: converted.name,
    convertedFileId: converted.id,
    created: latestFileVersion.created,
    id: latestFileVersion.id,
    sourceFile: source.name,
    sourceFileId: source.id,
    status: true,
    versionName: latestFileVersion.versionName,
  }
}

module.exports = {
  Mutation: {
    uploadFileVersion,
  },
}
