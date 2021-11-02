/* eslint-disable no-await-in-loop */
const { useTransaction } = require('@coko/server')
// const Zip = require('adm-zip')
const archiver = require('archiver')
const lodash = require('lodash')
const moment = require('moment')
const Book = require('../../../models/book/book')
const BookComponent = require('../../../models/bookComponent/bookComponent')
const BookComponentFile = require('../../../models/bookComponentFile/bookComponentFile')
const File = require('../../../models/file/file')
const FileService = require('../../../services/file/fileService')

module.exports = app => {
  app.get('/downloadFileVersion', async (req, res) => {
    const { id } = req.query
    const { name, oid, mimeType, source } = await File.query().findOne({ id })

    res.setHeader(
      'Content-disposition',
      `attachment; filename=${encodeURIComponent(name)}`,
    )

    res.setHeader('Content-type', mimeType)

    if (oid) {
      await useTransaction(async transaction => {
        return new Promise(resolve => {
          FileService.read({
            stream: res,
            oid,
            transaction,
            end: resolve,
          })
        })
      })

      res.end()
    } else {
      res.end(source)
    }
  })

  app.get('/downloadFileVersionsAsZip', async (req, res) => {
    useTransaction(async trx => {
      const { bookComponentId, fileIds, allFiles } = req.query

      const bookComponent = await BookComponent.query().findOne({
        id: bookComponentId,
      })

      if (!bookComponent) return

      const bookParent = await Book.query().findOne({
        id: bookComponent.bookId,
      })

      let files = []

      // Find the file objects via the ids passed into the HTTP GET
      // This path includes fileIds that might be old versions (non-latest) of Files
      if (fileIds && fileIds.length > 0 && allFiles === 'false')
        files = await File.query().findByIds(fileIds)
      // else set up the files to be all the linked Files via the Book Component File
      else if (allFiles === 'true') {
        // All the latest versions of the Book Component Files.
        // As written this SQL will never return older versions of Files.
        const bookComponentFiles = await BookComponent.latestComponentFiles(
          bookComponent,
        )

        files = lodash.map(
          bookComponentFiles,
          item => lodash.pick(item, 'file').file,
        )
      }

      const archive = archiver('zip', { zlib: { level: 9 } })

      const tsStr = moment().format('YYYY_MM_DD-hh_mm_ss')

      let fnAlias = ''

      if (bookParent.settings.chapterIndependently === false) {
        fnAlias = `${bookParent.alias}`
      } else {
        fnAlias = `${bookComponent.alias}`
      }

      const fileNameStr = `bcms-${fnAlias}-version-${bookComponent.versionName}-${tsStr}.zip`

      res.setHeader(
        'Content-disposition',
        `attachment; filename=${encodeURIComponent(fileNameStr)}`,
      )

      res.setHeader('Content-type', 'application/zip')

      archive.pipe(res)

      for (let index = 0; index < files.length; index += 1) {
        // Need to get versionName string from bookComponentFile
        // We can't assume the path of allFiles === true BookComponetFiles objects include old versions
        // eslint-disable-next-line no-await-in-loop
        const associatedBookComponentFile = await BookComponentFile.query().findOne(
          { fileId: files[index].id },
        )

        // We do a custom re-naming from category to special name for some categories, for the ZIP folder name
        let folderName = files[index].category

        switch (files[index].category) {
          case 'pdf':
            folderName = 'display-pdfs'
            break
          case 'image':
            folderName = 'images'
            break
          case 'cover':
            folderName = 'metadata'
            break
          case 'comment':
            folderName = 'review'
            break
          case 'supplement':
            folderName = 'suppl'
            break
          default:
            break
        }

        const readStream = await FileService.read({
          oid: files[index].oid,
          transaction: trx,
          id: files[index].id,
        })

        archive.append(readStream, {
          name: `${folderName}/version-${associatedBookComponentFile.versionName}/${files[index].name}`,
        })
      }

      await archive.finalize()

      res.end()
    })
  })
}
