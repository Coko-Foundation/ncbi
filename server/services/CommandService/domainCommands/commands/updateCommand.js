/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')

const has = require('lodash/has')
const get = require('lodash/get')
const omit = require('lodash/omit')
const merge = require('lodash/merge')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')
const FileType = require('file-type')
const concat = require('concat-stream')

// const { logger } = require('@coko/server')
const { Book, BookComponent, File } = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')
const BookComponentOrder = require('../../../bookComponent/bookComponentOrder')
const { domainRequest } = require('../../../axiosService')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Book Update Command'
  }

  ncbi = {
    attributes: {
      'toc-max-depth': 'data.settings.toc.tocMaxDepth',
      'toc-contributors': 'data.settings.toc.contributors',
      'toc-all-title': 'data.settings.toc.allTitle',
      'toc-document-history': 'data.settings.toc.documentHistory',
      'toc-sub-title': 'data.settings.toc.subtitle',
      'ignore-bookorder': 'data.settings.ignoreBookOrderFile',
      'issue-versions': 'data.settings.multiplePublishedVersions',
      'alternate-versions-pdf-book': 'data.wholeBook',
      'alternate-versions-pdf': 'data.eachChapter',
      'create-wholebook-pdf': 'data.wholeBook',
      'create-pdf': 'data.eachChapter',
      'ukpmc-journal': 'ncbiData.ukpmc-journal',
    },
    properties: {
      entire_journal_open_access: 'ncbiData.entire_journal_open_access',
    },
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

    const { status, data } = await domainRequest(
      `domains/${book.domainId}/`,
      'PATCH',
      this.update(ncbiBook),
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

  update(ncbiBook) {
    const properties = {}

    // eslint-disable-next-line no-restricted-syntax
    for (const key of Object.keys(this.ncbi.properties)) {
      properties[key] = get(this, this.ncbi.properties[key], false)
    }

    ncbiBook.properties = { ...ncbiBook.properties, ...properties }

    ncbiBook.attributes = ncbiBook.attributes
      .map(attr => {
        if (has(this, this.ncbi.attributes[attr.name])) {
          attr.value = get(this, this.ncbi.attributes[attr.name])

          if (
            get(this, this.ncbi.attributes[attr.name]) === true ||
            get(this, this.ncbi.attributes[attr.name]) === false
          ) {
            attr.value =
              get(this, this.ncbi.attributes[attr.name]) === true ? 'yes' : 'no'
          }
        } else if (
          typeof this[this.ncbi.attributes[attr.name]] === 'function'
        ) {
          attr.value = this[this.ncbi.attributes[attr.name]]()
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
