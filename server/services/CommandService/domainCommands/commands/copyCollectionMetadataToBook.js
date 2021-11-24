/* eslint-disable no-await-in-loop */
const { Book, Collection, File } = require('@pubsweet/models')

class CopyCollectionMetadataToBook {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Copy Collection Metadata To Book Command'
  }

  constructor({ data, transaction }) {
    this.data = data
    this.transaction = transaction
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    const collectionToCopy = await Collection.query(this.transaction).findOne({
      id: this.data.collection.id,
    })

    const bookToUpdate = await Book.query(this.transaction).findOne({
      id: this.data.book.id,
    })

    // console.log(collectionToCopy)
    // console.log(bookToUpdate)

    // https://gitlab.coko.foundation/ncbi/ncbi/-/issues/813
    //
    if (bookToUpdate.settings.chapterIndependently) {
      // Chapter books
      // All workflows : Copy cover, publisher name, publisher location.

      const cover = await File.query().findOne({
        id: collectionToCopy.fileCover,
      })

      if (cover) {
        await Book.query(this.transaction)
          .patch({ fileCover: cover.id })
          .findOne({ id: bookToUpdate.id })
      }

      // PDF workflow : Copy all permissions and all notes , with attribute "note-type" === 'courtesy-note'
      if (bookToUpdate.workflow === 'pdf') {
        // TODO
      }
    } else {
      // wholebooks.
      // For PDF and XML : Copy cover
      // Just for PDF : Copy all permissions and all notes , with attribute "note-type" === 'courtesy-note'
    }
  }
}

module.exports = CopyCollectionMetadataToBook
