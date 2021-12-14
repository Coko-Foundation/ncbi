/* eslint-disable no-async-promise-executor */
/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const { logger } = require('@coko/server')
const { BookComponent } = require('@pubsweet/models')

const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const FileService = require('../../services/file/fileService')

const { ON_UPLOAD_PROGRESS } = asyncIterators

const validateUpload = async bc => {
  const [sourceFile] = await BookComponent.latestComponentFiles(bc, 'source')

  const [convertedFile] = await BookComponent.latestComponentFiles(
    bc,
    'converted',
  )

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
  const pubsub = await getPubsub()
  // const filesSaved = []

  logger.info(files)

  // eslint-disable-next-line no-plusplus
  // for (let i = 0; i < files.length; i++) {
  return await Promise.all(
    files.map(async filePromise => {
      return new Promise(async resolve => {
        const { filename, createReadStream: stream } = await filePromise.data

        logger.info(filename)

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

        resolve(file)
      })
    }),
  )

  // const { filename, createReadStream: stream } = await files[i].data

  // logger.info(filename)

  // pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
  //   uploadConvertFileProgress: {
  //     file: filename,
  //     percentage: 1,
  //     status: 'uploading',
  //     total: files.length,
  //   },
  // })

  // logger.info(`${i} : ${filename} `)
  // const streamFile = stream()

  // const file = await FileService.write(
  //   { stream: streamFile, filename, category },
  //   context.user,
  // )

  // logger.info(file)
  // filesSaved.push(file)

  // pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
  //   uploadConvertFileProgress: {
  //     file: filename,
  //     percentage: 100,
  //     status: 'uploaded',
  //     total: files.length,
  //   },
  // })
  // }

  // return filesSaved
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
