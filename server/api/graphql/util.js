const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const {
  logger: { getRawLogger },
} = require('@coko/server')

const logger = getRawLogger()

const { BookComponent, File } = require('@pubsweet/models')
const FileType = require('file-type')
const concat = require('concat-stream')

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

  // eslint-disable-next-line no-return-await
  return await Promise.all(
    files.map(
      async file =>
        // eslint-disable-next-line no-async-promise-executor
        new Promise(async (resolve, reject) => {
          const { stream, filename } = await file.data

          pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
            uploadConvertFileProgress: {
              file: filename,
              percentage: 1,
              status: 'uploading',
              total: files.length,
            },
          })

          stream
            .pipe(
              concat(async sourceBuffer => {
                let fileItem = {}

                try {
                  fileItem = new File({
                    category,
                    mimeType:
                      ((await FileType.fromBuffer(sourceBuffer)) || {}).mime ||
                      'text/plain',
                    name: filename,
                    source: sourceBuffer,
                  })
                } catch (e) {
                  logger.error(`Inside stream: ${e}`)
                }

                pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
                  uploadConvertFileProgress: {
                    file: filename,
                    percentage: 100,
                    status: 'uploaded',
                    total: files.length,
                  },
                })

                let fil = {}
                logger.error(`before saving`)

                try {
                  fil = await fileItem.save()
                } catch (e) {
                  logger.error(`when it is saved : ${e}`)
                }

                logger.error('after saving')
                resolve(fil)
              }),
            )
            .on('error', e => {
              logger.error(`Stream Pipe: ${e}`)
            })
        }),
    ),
  )
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
