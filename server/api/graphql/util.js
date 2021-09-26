/* eslint-disable consistent-return */
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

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
  const fileObjects = await Promise.all(
    files.map(
      async ({ fileSize, data }) =>
        // eslint-disable-next-line no-async-promise-executor
        new Promise(async resolve => {
          const { stream, filename } = await data

          if (!fileSize) {
            pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
              uploadConvertFileProgress: {
                file: filename,
                percentage: 0,
                status: 'upload-failed',
                total: files.length,
              },
            })

            resolve(null)
          }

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
              pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
                uploadConvertFileProgress: {
                  file: filename,
                  percentage: 100,
                  status: 'uploaded',
                  total: files.length,
                },
              })

              try {
                resolve(
                  new File({
                    category,
                    mimeType:
                      ((await FileType.fromBuffer(sourceBuffer)) || {}).mime ||
                      'text/plain',
                    name: filename,
                    source: sourceBuffer,
                  }),
                )
              } catch (e) {
                resolve(null)
              }
            }),
          )
        }),
    ),
  )

  const cleanObjects = fileObjects.filter(el => el != null)

  // eslint-disable-next-line no-return-await
  return cleanObjects.map(async fileItem => await fileItem.save())
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
