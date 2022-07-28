const { UserInputError } = require('apollo-server-express')

const omit = require('lodash/omit')
const merge = require('lodash/merge')
const mergeWith = require('lodash/mergeWith')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')

const {
  Book,
  Division,
  Collection,
  File,
  Organisation,
} = require('@pubsweet/models')

const DomainTranslation = require('../../../domainTranslation/domainTranslation')
const { domainRequest } = require('../../../axiosService')
const { model: Events } = require('../../../events/eventService')
const FileService = require('../../../file/fileService')
const notify = require('../../../notify')

const OrderService = require('../../../orderService/orderService')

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
    this.addBookToCollection = data.addBookToCollection
  }

  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    const domain = new Domain({
      entity: 'Book',
      id: this.id,
      transaction: this.transaction,
      domainId: this.data.domainId,
    })

    let getDetails = {}

    try {
      getDetails = await domain.executeCommand('getDetails')
    } catch (e) {
      throw new Error(e)
    }

    const ncbiBook = getDetails.domain
    const book = getDetails.model

    const updateObject = await this.update(ncbiBook)

    const domainId = this.data.domainId ? this.data.domainId : book.domainId

    const { status, data } = await domainRequest(
      `domains/${domainId}/`,
      'PATCH',
      updateObject,
    )

    if (status === 204 && !isEmpty(this.data)) {
      this.data = await FileService.updateCover(
        this.fileCover,
        'cover',
        this.data,
        'fileCover',
      )

      this.data = await FileService.updateCover(
        this.fileAbstract,
        'abstract',
        this.data,
        'fileAbstract',
      )

      const updatedBook = await Book.query(this.transaction).patchAndFetchById(
        this.id,
        {
          ...this.data,
          publishedDate: this.data.publishedDate
            ? new Date(this.data.publishedDate).toISOString()
            : null,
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
      const submittedCollectionId = this.data.collectionId

      if (submittedCollectionId !== undefined) {
        // if changing or removing collection, remove from old collection
        if (
          (existingCollectionId && submittedCollectionId === null) ||
          (existingCollectionId &&
            submittedCollectionId !== existingCollectionId)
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
          (this.data.collectionId &&
            this.data.collectionId !== existingCollectionId) ||
          this.addBookToCollection === true
        ) {
          const col = await Collection.addBookToCollection(
            {
              collectionId: this.data.collectionId,
              bookId: this.id,
            },
            this.transaction,
          )

          this.data.fileCover = col.metadata.applyCoverToBooks
            ? col.fileCover
            : this.data.fileCover
        }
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
            bookId: updatedBook.id,
          })
        }

        Events.notify('BookUpdated', {
          domains: [updatedBook.id],
          cover: this.data.fileCover
            ? await File.query(this.transaction).findOne({
                id: this.data.fileCover,
              })
            : null,
          bcmsDomains: [updatedBook.domain],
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

    if (status === 401) {
      throw new Error('Unathorized Access')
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
      const division = await Division.query(this.transaction).findOne({
        bookId: this.id,
        label: 'body',
      })

      await OrderService.model(division, {
        transaction: this.transaction,
        exclude: itm => itm.componentType === 'part',
        deep: true,
      })
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async deleteBookCover(restUpdate, book) {
    // remove image from Files if null
    // use relations to delete automatically
    if (restUpdate.fileCover === null && book.fileCover !== null) {
      await File.query(this.transaction).deleteById(book.fileCover)
    }

    if (restUpdate.fileAbstract === null && book.fileAbstract !== null) {
      await File.query(this.transaction).deleteById(book.fileAbstract)
    }
  }
}

module.exports = UpdateCommand
