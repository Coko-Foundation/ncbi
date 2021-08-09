/* eslint-disable no-await-in-loop */
const { Book } = require('@pubsweet/models')

const PackageCollection = require('../../../ncbiConnectionManager/packageCollection')

class SendTocPmcCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Send Toc PMC Command'
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    const books = await Book.query().whereNotNull('file_toc')

    await Book.query()
      .patch({ fileToc: null })
      .whereIn({ id: books.map(b => b.id) })

    // eslint-disable-next-line no-plusplus
    for (let i = 0, len = books.length; i < len; i++) {
      const file = await File.query().findOne({ id: books[i].fileToc })

      const iteration = await PackageCollection.sendForConversion(
        'preview',
        [file],
        {
          domain: books[i].domain,
        },
      )

      let msg = await iteration.next()

      while (!msg.done) {
        msg = await iteration.next()
      }
    }
  }
}

module.exports = SendTocPmcCommand
