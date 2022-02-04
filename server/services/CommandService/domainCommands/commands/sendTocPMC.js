/* eslint-disable no-await-in-loop */
const { Book, File, Toc, Collection } = require('@pubsweet/models')
const { useTransaction } = require('@coko/server')

const PackageCollection = require('../../../ncbiConnectionManager/packageCollection')

class SendTocPmcCommand {
  constructor({ bookComponent }) {
    this.bookComponent = bookComponent || null
    this.tocs = []
    this.scheduled = !bookComponent
  }

  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Send Toc PMC Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    if (this.bookComponent) {
      this.tocs.push(this.bookComponent)
    } else {
      this.tocs = await Toc.query().where({
        componentType: 'toc',
      })
    }

    await this.sendToc()
  }

  async sendToc() {
    let updatedToc = []
    const { tocs } = this

    // Find TOC XML FILES
    // eslint-disable-next-line no-plusplus
    for (let i = 0, len = tocs.length; i < len; i++) {
      const [convertedFile] = await Toc.latestComponentFiles(
        tocs[i],
        'converted',
      )

      if (convertedFile) {
        let tocEntity = {}

        if (tocs[i].bookId) {
          tocEntity = await Book.query().findOne({
            id: tocs[i].bookId,
          })
        } else if (tocs[i].collectionId) {
          tocEntity = await Collection.query().findOne({
            id: tocs[i].collectionId,
          })
        }

        let files = []

        if (this.scheduled) {
          files = await File.query().whereRaw(
            "id = ? and updated > now() - interval '1 day' or id = ?",
            [convertedFile.fileId, (tocEntity.fileCover || {}).id || null],
          )
        } else {
          files = await File.query().whereIn('id', [
            convertedFile.fileId,
            (tocEntity.fileCover || {}).id || null,
          ])
        }

        if (files.length) {
          updatedToc = updatedToc.concat({
            domain: tocEntity.domain,
            files,
            bcmsId: tocs[i].alias,
          })
        }
      }
    }

    // send for preview the selected files
    useTransaction(async transaction => {
      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = updatedToc.length; i < len; i++) {
        const iteration = await PackageCollection.sendForConversion(
          'tocPreview',
          [updatedToc[i].files],
          {
            domain: updatedToc[i].domain,
            release: true,
            target_database: 'prod',
          },
          transaction,
        )

        let msg = await iteration.next()

        while (!msg.done) {
          msg.value.bcmsId = updatedToc[i].bcmsId
          msg = await iteration.next()
        }
      }
    })
  }
}

module.exports = SendTocPmcCommand
