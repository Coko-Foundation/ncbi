const { UserInputError } = require('apollo-server-express')

const omit = require('lodash/omit')
const merge = require('lodash/merge')
const mergeWith = require('lodash/mergeWith')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')

const {
  Book,
  BookComponent,
  Collection,
  File,
  Organisation,
} = require('@pubsweet/models')
// const { logger } = require('@coko/server')

const DomainTranslation = require('../../../domainTranslation/domainTranslation')
const DivisionService = require('../../../division/divisionService')
const BookComponentOrder = require('../../../bookComponent/bookComponentOrder')
const { domainRequest } = require('../../../axiosService')
const { model: Events } = require('../../../events/eventService')
const FileService = require('../../../file/fileService')
const notify = require('../../../notify')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Book Update Command'
  }

  constructor(data) {
    this.id = data.id

    this.data = omit(data.input, ['fileCover', 'fileAbstract', 'transaction'])
    this.fileCover = data.input && data.input.fileCover
    this.fileAbstract = data.input && data.input.fileAbstract
    this.transaction = data.transaction
    this.user = data.user
  }

  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    const domain = new Domain({
      entity: 'Book',
      id: this.id,
      transaction: this.transaction,
    })

    const { domain: ncbiBook, model: book } = await domain.executeCommand(
      'getDetails',
    )

    const updateObject = await this.update(ncbiBook)

    const { status, data } = await domainRequest(
      `domains/${book.domainId}/`,
      'PATCH',
      updateObject,
    )

    if (status === 204 && !isEmpty(this.data)) {
      let cover = null
      let abstractfile = null

      if (this.fileCover) {
        const { filename, createReadStream: stream } = await this.fileCover

        if (stream) {
          cover = await FileService.write({
            filename,
            stream: stream(),
            category: 'cover',
          })
        } else {
          cover = { id: this.fileCover }
        }

        this.data = cloneDeep({
          ...this.data,
          fileCover: cover.id || null,
        })
      } else if (this.fileCover === null) {
        this.data = cloneDeep({
          ...this.data,
          fileCover: null,
        })
      }

      if (this.fileAbstract) {
        const { filename, createReadStream: stream } = await this.fileAbstract

        if (stream) {
          abstractfile = await FileService.write({
            filename,
            stream: stream(),
            category: 'cover',
          })
        } else {
          abstractfile = { id: this.fileAbstract }
        }

        this.data = cloneDeep({
          ...this.data,
          fileAbstract: abstractfile.id,
        })
      } else if (this.fileAbstract === null) {
        this.data = cloneDeep({
          ...this.data,
          fileAbstract: null,
        })
      }

      const updatedBook = await Book.query(this.transaction).patchAndFetchById(
        this.id,
        {
          ...this.data,
          settings: merge(cloneDeep(book.settings), this.data.settings),
          metadata: mergeWith(
            {},
            book.metadata,
            this.data.metadata,
            // merge objects, but replace arrays with incoming
            (_, newValue) => (Array.isArray(newValue) ? newValue : undefined),
          ),
        },
      )

      // handle book belonging to collection
      const originalData = book
      const existingCollectionId = originalData.collectionId

      // if changing or removing collection, remove from old collection
      if (
        this.data.collectionId === null &&
        existingCollectionId &&
        this.data.collectionId !== existingCollectionId
      ) {
        await Collection.removeBookFromCollection(
          {
            collectionId: existingCollectionId,
            bookId: this.id,
          },
          this.transaction,
        )
      }

      // if changing or adding to collection, add to new collection
      if (
        this.data.collectionId &&
        this.data.collectionId !== existingCollectionId
      ) {
        await Collection.addBookToCollection(
          {
            collectionId: this.data.collectionId,
            bookId: this.id,
          },
          this.transaction,
        )
      }

      // check and update if needed
      await this.updateComponentsOrder(updatedBook, book)

      // check and delete if needed
      await this.deleteBookCover(updatedBook, book)

      const bookResult = await Book.query(this.transaction).findOne({
        id: book.id,
      })

      if (updatedBook) {
        // The MetadataForm doesn't set the 'settings' dictionary in the incoming data
        // We don't want to send an email if the user changed "Settings" , only "Metadata" changes should get an email.

        if (this.data.settings === undefined) {
          notify('bookMetadataUpdated', {
            bookTitle: updatedBook.title,
            organisationId: updatedBook.organisationId,
            userId: this.user,
            alias: updatedBook.alias,
          })
        }

        Events.notify('BookUpdated', {
          domains: [book.alias],
          cover,
        })
      }

      // eslint-disable-next-line no-return-await
      return await bookResult.getFile(this.transaction)
    }

    if (status === 204) {
      return true
    }

    if (status === 400) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    throw new Error('Could not update Book domain')
  }

  async update(ncbiBook) {
    const template = ncbiBook
    const values = cloneDeep(this.data)

    // publisher for the domain is the abbreviation, not our id
    if (values.settings && values.settings.publisher) {
      const publisherId = values.settings.publisher

      const publisherOrg = await Organisation.query(this.transaction).findById(
        publisherId,
      )

      values.settings.publisher = publisherOrg.abbreviation
    }

    const domainUpdateData = DomainTranslation.createBookDomainUpdateObjectFromData(
      template,
      values,
    )

    return domainUpdateData
  }

  async updateComponentsOrder(restUpdate, book) {
    if (
      book.settings.toc &&
      restUpdate.settings.toc &&
      restUpdate.settings.toc.order_chapters_by !==
        book.settings.toc.order_chapters_by
    ) {
      const divisionService = await DivisionService.getDivision(
        {
          bookId: this.id,
          label: 'body',
        },
        this.transaction,
      )

      const orderService = new BookComponentOrder(divisionService)
      await orderService.orderBy(restUpdate.settings.toc.order_chapters_by)

      const bookComponents = await BookComponent.query(this.transaction).where({
        bookId: book.id,
        componentType: 'part',
      })

      await Promise.all(
        bookComponents.map(async bc => {
          // eslint-disable-next-line no-shadow
          const orderService = new BookComponentOrder({ baseModel: bc })
          // eslint-disable-next-line no-return-await
          return await orderService.orderBy(
            restUpdate.settings.toc.order_chapters_by,
          )
        }),
      )
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async deleteBookCover(restUpdate, book) {
    // remove image from Files if null
    // use relations to delete automatically
    if (restUpdate.fileCover === null && book.fileCover !== null) {
      await File.query(this.transaction).deleteById(book.fileCover)
    }
  }
}

module.exports = UpdateCommand
