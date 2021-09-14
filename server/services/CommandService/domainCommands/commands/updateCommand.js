/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')

const omit = require('lodash/omit')
const merge = require('lodash/merge')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')
const FileType = require('file-type')
const concat = require('concat-stream')

// const { logger } = require('@coko/server')
const { Book, BookComponent, File } = require('@pubsweet/models')

const UpdateDomain = require('./helper/updateDomain')
const DivisionService = require('../../../division/divisionService')
const BookComponentOrder = require('../../../bookComponent/bookComponentOrder')
const { domainRequest } = require('../../../axiosService')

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
    this.ncbiData = data.ncbiData
    this.transaction = data.transaction

    this.updateOnlyDomain = isEmpty(this.data)
  }

  async saveFilecover() {
    const { stream, filename } = await this.fileCover

    return new Promise(resolve => {
      stream.pipe(
        concat(async sourceBuffer => {
          const fileModelSource = new File({
            category: 'cover',
            fileSize: 1,
            mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
            name: filename,
            source: sourceBuffer,
          })

          resolve(fileModelSource.save(this.transaction))
        }),
      )
    })
  }

  async saveFileAbstact() {
    const { stream, filename } = await this.fileAbstract
    return new Promise(resolve => {
      stream.pipe(
        concat(async sourceBuffer => {
          const fileModelSource = new File({
            category: 'cover',
            fileSize: 1,
            mimeType: (await FileType.fromBuffer(sourceBuffer)).mime,
            name: filename,
            source: sourceBuffer,
          })

          resolve(fileModelSource.save(this.transaction))
        }),
      )
    })
  }

  async run() {
    const updateDomain = new UpdateDomain(
      this.id,
      { ...this.data, ...this.ncbiData },
      Book,
      this.transaction,
    )

    const { domain: ncbiBook, model: book } = await updateDomain.update()

    const { status, data } = await domainRequest(
      `domains/${book.domainId}/`,
      'PATCH',
      ncbiBook,
    )

    if (this.updateOnlyDomain) {
      return data
    }

    if (status === 204) {
      let cover = {}
      let abstractfile = {}

      if (this.fileCover instanceof Promise) {
        cover = await this.saveFilecover()

        this.data = cloneDeep({
          ...this.data,
          fileCover: cover.id || null,
        })
      } else {
        this.data = cloneDeep({
          ...this.data,
          fileCover: isEmpty(this.fileCover) ? null : book.fileCover,
        })
      }

      if (this.fileAbstract instanceof Promise) {
        abstractfile = await this.saveFileAbstact()

        this.data = cloneDeep({
          ...this.data,
          fileAbstract: abstractfile.id,
        })
      } else {
        this.data = cloneDeep({
          ...this.data,
          fileAbstract: isEmpty(this.fileAbstract) ? null : book.fileAbstract,
        })
      }

      const updatedBook = await Book.query(this.transaction)
        .patch({
          ...this.data,
          settings: merge(cloneDeep(book.settings), this.data.settings),
        })
        .findOne({ id: this.id })
        .returning('*')

      // check and update if needed
      await this.updateComponentsOrder(updatedBook, book)

      // check and delete if needed
      await this.deleteBookCover(updatedBook, book)

      const bookResult = await Book.query(this.transaction).findOne({
        id: book.id,
      })

      // eslint-disable-next-line no-return-await
      return await bookResult.getFile(this.transaction)
    }

    if (status === 400) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    throw new Error('Could not update Book domain')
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
