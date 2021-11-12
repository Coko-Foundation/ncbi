/* eslint-disable no-await-in-loop */
const { Book, File } = require('@pubsweet/models')
const { useTransaction } = require('@coko/server')

const PackageCollection = require('../../../ncbiConnectionManager/packageCollection')

class SendTocPmcCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Send Toc PMC Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    const books = await Book.query().whereNotNull('fileToc')

    await Book.query()
      .patch({ fileToc: null })
      .whereIn(
        'id',
        books.map(b => b.id),
      )

    useTransaction(async transaction => {
      // eslint-disable-next-line no-plusplus
      for (let i = 0, len = books.length; i < len; i++) {
        const file = await File.query().whereIn('id', [
          books[i].fileToc,
          books[i].fileCover,
        ])

        const iteration = await PackageCollection.sendForConversion(
          'tocPreview',
          [file],
          {
            domain: books[i].domain,
            release: true,
            target_database: 'prod',
          },
          transaction,
        )

        let msg = await iteration.next()

        while (!msg.done) {
          msg = await iteration.next()
        }
      }
    })
  }
}

module.exports = SendTocPmcCommand
