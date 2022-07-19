const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const FileService = require('../../services/file/fileService')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const validateUpload = async contentProccess => {
  const bc = contentProccess.object
  const Model = contentProccess.model
  const [sourceFile] = await Model.latestComponentFiles(bc, 'source')

  const [convertedFile] = await Model.latestComponentFiles(bc, 'converted')

  if (
    (bc.workflow === 'xml' || bc.workflow === 'word') &&
    bc.status === 'converting'
  ) {
    throw new Error('You cannot upload file during Converting')
  }

  if (bc.status === 'loading-preview' || bc.status === 'converting') {
    throw new Error(
      'You cannot upload file during converting or loading preview.',
    )
  }

  if (
    ((sourceFile && sourceFile.status === 'loading-preview') ||
      (sourceFile && sourceFile.status === 'converting') ||
      (convertedFile && convertedFile.status === 'loading-preview') ||
      (convertedFile && convertedFile.status === 'converting')) &&
    bc.status === 'in-review'
  ) {
    throw new Error(
      'You cannot upload file during loading preview of the file and status of bc in Review.',
    )
  }
}

const uploadStreamFile = async (files, category, context) => {
  try {
    const pubsub = await getPubsub()

    const handleFile = async f => {
      const { filename, createReadStream: stream } = f

      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: filename,
          percentage: 1,
          status: 'uploading',
          total: files.length,
        },
      })

      const streamFile = stream()

      const file = await FileService.write(
        { stream: streamFile, filename, category },
        context.user,
      )

      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: filename,
          percentage: 100,
          status: 'uploaded',
          total: files.length,
        },
      })

      return file
    }

    return Promise.all(
      files.map(async fileObject => {
        const f = await fileObject.data
        return handleFile(f)
      }),
    )
  } catch (e) {
    throw new Error(e)
  }
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
