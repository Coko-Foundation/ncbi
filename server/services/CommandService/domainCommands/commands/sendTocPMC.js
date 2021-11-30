/* eslint-disable no-await-in-loop */
const { Book, File, BookComponent } = require('@pubsweet/models')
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
      this.tocs = await BookComponent.query().where({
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
      const [convertedFile] = await BookComponent.latestComponentFiles(
        tocs[i],
        'converted',
      )

      if (convertedFile) {
        const { fileCover, domain } = await Book.query().findOne({
          id: tocs[i].bookId,
        })

        let files = []

        if (this.scheduled) {
          files = await File.query().whereRaw(
            "id = ? and updated > now() - interval '1 day' or id = ?",
            [convertedFile.fileId, (fileCover || {}).id || null],
          )
        } else {
          files = await File.query().whereIn('id', [
            convertedFile.fileId,
            (fileCover || {}).id || null,
          ])
        }

        if (files.length) {
          updatedToc = updatedToc.concat({
            domain,
            files,
            bookComponentId: convertedFile.bookComponentId,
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
          msg.value.bookComponentId = updatedToc[i].bookComponentId
          msg = await iteration.next()
        }
      }
    })
  }
}

module.exports = SendTocPmcCommand
