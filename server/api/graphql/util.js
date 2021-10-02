/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const { LargeObjectManager } = require('pg-large-object')

const FileType = require('file-type')
const concat = require('concat-stream')

const {
  logger: { getRawLogger },
  useTransaction,
} = require('@coko/server')

const logger = getRawLogger()

const { BookComponent, File } = require('@pubsweet/models')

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

  if (bc.workflow === 'pdf' && bc.status === 'tagging') {
    throw new Error('You cannot upload display pdfs during Tagging')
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

  // eslint-disable-next-line no-plusplus
  const filesLoaded = await useTransaction(async trx => {
    const connection = await trx.client.acquireConnection()

    const blobManager = new LargeObjectManager({
      pg: connection,
    })

    const filesSaved = []

    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < files.length; i++) {
      const { stream, filename } = await files[i].data

      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: filename,
          percentage: 1,
          status: 'uploading',
          total: files.length,
        },
      })

      const bufferSize = 16384

      const [oid, streamFile] = await blobManager.createAndWritableStreamAsync(
        bufferSize,
      )

      // The server has generated an oid
      logger.info(`Creating a large object with the oid: ${oid}`)
      let mime = ''

      stream.pipe(
        concat(async sourceBuffer => {
          mime =
            ((await FileType.fromBuffer(sourceBuffer)) || {}).mime ||
            'text/plain'
        }),
      )

      stream.pipe(streamFile)

      filesSaved.push(
        await new Promise((resolve, reject) => {
          streamFile.on('finish', data => {
            resolve({ oid, streamFile: stream, filename, mime })
          })
        }),
      )
    }

    return filesSaved
  })

  const fileObjects = await Promise.all(
    filesLoaded.map(async ({ streamFile, oid, filename, mime }) => {
      const fileItem = new File({
        category,
        mimeType: mime || 'text/plain',
        name: filename,
        oid,
        source: Buffer.from(''),
      })

      return fileItem
    }),
  )

  return await Promise.all(
    fileObjects.map(async file => {
      pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
        uploadConvertFileProgress: {
          file: file.filename,
          percentage: 100,
          status: 'uploaded',
          total: files.length,
        },
      })

      return await file.save()
    }),
  )
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
