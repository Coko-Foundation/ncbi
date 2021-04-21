/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')

const has = require('lodash/has')
const get = require('lodash/get')
const omit = require('lodash/omit')
const merge = require('lodash/merge')
const cloneDeep = require('lodash/cloneDeep')

const FileType = require('file-type')
const concat = require('concat-stream')

const { Book, Collection, File } = require('@pubsweet/models')

const { domainRequest } = require('../../../axiosService')

const {
  DivisionService,
  BookComponentOrder,
  BookComponentService,
} = require('../../..')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Update Command'
  }

  ncbiAttributes = {
    'toc-max-depth': 'settings.toc.tocMaxDepth',
    'toc-contributors': 'settings.toc.contributors',
    'toc-all-title': 'settings.toc.allTitle',
    'toc-document-history': 'settings.toc.documentHistory',
    'toc-sub-title': 'settings.toc.subtitle',
    'ignore-bookorder': 'settings.ignoreBookOrderFile',
    'issue-versions': 'settings.multiplePublishedVersions',
    'alternate-versions-pdf-book': 'wholeBook',
    'alternate-versions-pdf': 'eachChapter',
    'create-wholebook-pdf': 'wholeBook',
    'create-pdf': 'eachChapter',
  }

  constructor(data) {
    this.id = data.id

    this.data = omit(data.input, ['fileCover', 'fileAbstract'])
    this.fileCover = data.input.fileCover
    this.fileAbstract = data.input.fileAbstract
  }

  async saveFilecover() {
    const { stream, filename } = await this.fileCover

    return new Promise((resolve, reject) => {
      stream.pipe(
        concat(async sourceBuffer => {
          const fileModelSource = new File({
            category: 'bookCover',
            fileSize: 1,
            mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
            name: filename,
            source: sourceBuffer,
          })

          resolve(fileModelSource.save())
        }),
      )
    })
  }

  async saveFileAbstact() {
    const { stream, filename } = await this.fileAbstract
    return new Promise((resolve, reject) => {
      stream.pipe(
        concat(async sourceBuffer => {
          const fileModelSource = new File({
            category: 'abstractCover',
            fileSize: 1,
            mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
            name: filename,
            source: sourceBuffer,
          })

          resolve(fileModelSource.save())
        }),
      )
    })
  }

  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    const domain = new Domain({ id: this.id })
    const { ncbiBook, book } = await domain.executeCommand('getDetails')

    const { status, data } = await domainRequest(
      `domains/${book.domainId}/`,
      'PATCH',
      this.updateAttributes(ncbiBook),
    )

    if (status === 204) {
      let cover = {}
      let abstractfile = {}

      if (this.fileCover instanceof Promise) {
        cover = await this.saveFilecover()

        this.data = cloneDeep({
          ...this.data,
          fileIdCover: cover.id,
        })
      }

      if (this.fileAbstract instanceof Promise) {
        abstractfile = await this.saveFileAbstact()

        this.data = cloneDeep({
          ...this.data,
          fileIdAbstract: abstractfile.id,
        })
      }

      const updatedBook = await Book.query()
        .patch({
          ...this.data,
          settings: merge(book.settings, this.data.settings),
          collections: this.data.collections || [],
        })
        .findOne({ id: this.id })
        .returning('*')

      // check and update if needed
      await this.updateCollection(book)

      // check and update if needed
      await this.updateComponentsOrder(updatedBook, book)

      // check and delete if needed
      await this.deleteBookCover(updatedBook, book)

      const bookResult = await Book.query().findOne({ id: book.id })
      // eslint-disable-next-line no-return-await
      return await bookResult.getFile()
    }

    if (status === 400) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    return false
  }

  updateAttributes(ncbiBook) {
    ncbiBook.attributes = ncbiBook.attributes
      .map(attr => {
        if (has(this.data, this.ncbiAttributes[attr.name])) {
          attr.value = get(this.data, this.ncbiAttributes[attr.name])

          if (
            get(this.data, this.ncbiAttributes[attr.name]) === true ||
            get(this.data, this.ncbiAttributes[attr.name]) === false
          ) {
            attr.value =
              get(this.data, this.ncbiAttributes[attr.name]) === true
                ? 'yes'
                : 'no'
          }
        } else if (typeof this[this.ncbiAttributes[attr.name]] === 'function') {
          attr.value = this[this.ncbiAttributes[attr.name]]()
        } else {
          return null
        }

        const valueId = attr.restrictions.find(v => v.value === attr.value)
        attr.value_id = valueId ? valueId.id : attr.value_id

        return {
          name: attr.name,
          value: attr.value_id,
        }
      })
      .filter(attr => attr != null)

    return ncbiBook
  }

  async updateComponentsOrder(restUpdate, book) {
    if (
      book.settings.toc &&
      restUpdate.settings.toc &&
      restUpdate.settings.toc.order_chapters_by !==
        book.settings.toc.order_chapters_by
    ) {
      const divisionService = await DivisionService.getDivision({
        bookId: this.id,
        label: 'body',
      })

      const orderService = new BookComponentOrder(divisionService)
      await orderService.orderBy(restUpdate.settings.toc.order_chapters_by)

      const bookComponentServices = await BookComponentService.getParts({
        bookId: book.id,
        componentType: 'part',
      })

      await Promise.all(
        bookComponentServices.map(async bcService => {
          // eslint-disable-next-line no-shadow
          const orderService = new BookComponentOrder(bcService)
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
    if (restUpdate.fileCoverId === null && book.fileCoverId !== null) {
      await File.query().deleteById(book.fileCoverId)
    }
  }

  async updateCollection(book) {
    if (this.data.collections) {
      await Promise.all(
        this.data.collections.map(async id => {
          const col = await Collection.query().findOne({ id })

          col.books.push(book.id)

          // eslint-disable-next-line no-return-await
          return await Collection.query()
            .patch({ books: col.books })
            .whereIn('id', this.data.collections)
        }),
      )
    }
  }
}

module.exports = UpdateCommand
