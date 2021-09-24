/* eslint-disable consistent-return */
const {
  getPubsub,
  asyncIterators,
} = require('pubsweet-server/src/graphql/pubsub')

const { BookComponent, File } = require('@pubsweet/models')
const FileType = require('file-type')
const concat = require('concat-stream')
const { logger } = require('@coko/server')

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
    files.map(async file =>
      // eslint-disable-next-line no-async-promise-executor
      new Promise(async (resolve, reject) => {
        try {
          const { fileSize } = file
          const { stream, filename } = await file.data

          if (!fileSize) {
            pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
              uploadConvertFileProgress: {
                file: filename,
                percentage: 0,
                status: 'upload-failed',
                total: files.length,
              },
            })

            return resolve({})
          }

          logger.info('0->', filename)

          pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
            uploadConvertFileProgress: {
              file: filename,
              percentage: 1,
              status: 'uploading',
              total: files.length,
            },
          })

          logger.info('1 ->', filename)

          stream.pipe(
            concat(async sourceBuffer => {
              let mimeType = 'text/plain'
              logger.info('2 ->', sourceBuffer, filename, fileSize)

              try {
                mimeType =
                  ((await FileType.fromBuffer(sourceBuffer)) || {}).mime ||
                  'text/plain'
              } catch (e) {
                logger.error('error', filename, e)
                const message = `Could not upload ${filename} ${e.message}`
                e.message = message

                pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
                  uploadConvertFileProgress: {
                    file: filename,
                    percentage: 0,
                    status: 'upload-failed',
                    total: files.length,
                  },
                })

                // reject(e)
                return e
              }

              const fileItem = new File({
                category,
                // fileSize,
                mimeType,
                name: filename,
                source: sourceBuffer,
              })

              const updated = await fileItem.save()

              pubsub.publish(`${ON_UPLOAD_PROGRESS}.${context.user}`, {
                uploadConvertFileProgress: {
                  file: filename,
                  percentage: 100,
                  status: 'uploaded',
                  total: files.length,
                },
              })

              return resolve(updated)
            }),
          )
        } catch (e) {
          logger.error(e, { file })
        }
      }).catch(err => {
        return err
      }),
    ),
  ).catch(err => {
    logger.error('promise all', err)

    return err
  })
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
