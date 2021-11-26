/* eslint-disable no-param-reassign */
const { Book, Collection, File } = require('@pubsweet/models')

class CopyCollectionMetadataToBook {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Copy Collection Metadata To Book Command'
  }

  constructor({ bookId, collectionId, transaction }) {
    this.bookId = bookId
    this.collectionId = collectionId
    this.transaction = transaction
  }

  // eslint-disable-next-line class-methods-use-this
  async run() {
    const collectionToCopy = await Collection.query(this.transaction).findOne({
      id: this.collectionId,
    })

    const bookToUpdate = await Book.query(this.transaction).findOne({
      id: this.bookId,
    })

    if (!collectionToCopy || !bookToUpdate) {
      return false
    }

    // console.log(collectionToCopy)
    // console.log(bookToUpdate)

    // https://gitlab.coko.foundation/ncbi/ncbi/-/issues/813
    //

    if (bookToUpdate.settings.chapterIndependently === true) {
      // Chapter books
      // All workflows : Copy cover, publisher name, publisher location.
      const cover = await File.query(this.transaction).findOne({
        id: collectionToCopy.fileCover,
      })

      if (cover) {
        await Book.query(this.transaction)
          .patch({ fileCover: cover.id })
          .findOne({ id: bookToUpdate.id })
      }

      bookToUpdate.metadata.pub_loc = collectionToCopy.metadata.pub_loc
      bookToUpdate.metadata.pub_name = collectionToCopy.metadata.pub_name

      // PDF workflow : Copy all permissions and all notes with attribute "note-type" === 'courtesy-note'
      if (bookToUpdate.workflow === 'pdf') {
        this.copyCopyrights({ bookToUpdate, collectionToCopy })

        // TODO notes
      }

      await Book.query(this.transaction)
        .patch({ metadata: bookToUpdate.metadata })
        .findOne({ id: bookToUpdate.id })
    } else {
      // wholebooks.
      // For PDF and XML : Copy cover
      if (bookToUpdate.workflow === 'pdf' || bookToUpdate.workflow === 'xml') {
        const cover = await File.query(this.transaction).findOne({
          id: collectionToCopy.fileCover,
        })

        if (cover) {
          await Book.query(this.transaction)
            .patch({ fileCover: cover.id })
            .findOne({ id: bookToUpdate.id })
        }
      }

      // Just for PDF : Copy all permissions and all notes with attribute "note-type" === 'courtesy-note'
      if (bookToUpdate.workflow === 'pdf') {
        this.copyCopyrights({ bookToUpdate, collectionToCopy })

        // TODO notes

        await Book.query(this.transaction)
          .patch({ metadata: bookToUpdate.metadata })
          .findOne({ id: bookToUpdate.id })
      }
    }

    return true
  }

  copyCopyrights = ({ bookToUpdate, collectionToCopy }) => {
    bookToUpdate.metadata.copyrightStatement =
      collectionToCopy.metadata.copyrightStatement

    bookToUpdate.metadata.copyrightYear =
      collectionToCopy.metadata.copyrightYear

    bookToUpdate.metadata.copyrightHolder =
      collectionToCopy.metadata.copyrightHolder

    bookToUpdate.metadata.openAccess = collectionToCopy.metadata.openAccess
    bookToUpdate.metadata.licenceType = collectionToCopy.metadata.licenceType

    bookToUpdate.metadata.otherLicenceType =
      collectionToCopy.metadata.otherLicenceType

    bookToUpdate.metadata.licenceStatement =
      collectionToCopy.metadata.licenceStatement
  }
}

module.exports = CopyCollectionMetadataToBook
