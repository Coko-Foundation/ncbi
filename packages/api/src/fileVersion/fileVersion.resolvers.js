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

const { model: FileVersion } = require('ncbi-data-model/src/fileVersion')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const uploadFileVersion = async (_, { file, id }, ctx) => {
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

  /* Create First BookComponent */
  const service = await BookComponentService.getBookComponent({ id })
  const versionName = (
    (Number.parseInt(service.model.versionName, 10) || 0) + 1
  ).toString()

  service.baseModel = Object.assign(
    service.model,
    {
      files: [source.id, converted.id],
      parentId: service.model.id,
      title: source.name,
    },
    {
      versionName,
    },
  )
  await service.baseModel.save()

  /* Copy it to file Version */
  const { versionName: latestVersion } = await FileVersion.query()
    .findOne({
      bookComponentId: id,
    })
    .orderBy('created')
  const modelFileVersion = new FileVersion(service.model)
  modelFileVersion.bookComponentId = id
  modelFileVersion.type = 'fileVersion'
  modelFileVersion.versionName = (
    Number.parseInt(latestVersion, 10) + 1
  ).toString()
  delete modelFileVersion.updated
  delete modelFileVersion.created
  delete modelFileVersion.componentType
  delete modelFileVersion.parentId

  await modelFileVersion.save()

  return service.baseModel
}

module.exports = {
  Mutation: {
    uploadFileVersion,
  },
}
