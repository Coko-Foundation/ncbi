/* eslint-disable no-return-await */
/* eslint-disable no-await-in-loop */
const { BookComponent, File } = require('@pubsweet/models')

const FileStore = require('../../services/file/fileStore')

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
  const filesSaved = []

  // eslint-disable-next-line no-plusplus
  for (let i = 0; i < files.length; i++) {
    const fileStore = new FileStore(await files[i].data, category, context.user)

    filesSaved.push(await fileStore.upload())
  }

  const fileObjects = await Promise.all(
    filesSaved.map(async ({ streamFile, oid, filename, mime }) => {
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
      return await file.save()
    }),
  )
}

module.exports = {
  uploadStreamFile,
  validateUpload,
}
