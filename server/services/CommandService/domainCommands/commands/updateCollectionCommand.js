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

const { Collection, BookComponent, File } = require('@pubsweet/models')

const DivisionService = require('../../../division/divisionService')
const BookComponentOrder = require('../../../bookComponent/bookComponentOrder')
const { domainRequest } = require('../../../axiosService')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Collection Update Command'
  }

  ncbi = {
    attributes: {
      'toc-pub-info': 'data.settings.toc.fullBookCitations',
      'collection-auto-rebuild': 'groupBooksBy',
      'collection-sort': 'data.settings.order_books_by',
      'collection-group': 'collectionGroup',
    },
    properties: {},
  }

  constructor(data) {
    this.id = data.id

    this.data = omit(data.input, ['fileCover', 'transaction'])
    this.fileCover = data.input && data.input.fileCover
    this.ncbiData = data.ncbiData
    this.transaction = data.transaction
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

  async run() {
    // eslint-disable-next-line global-require
    const Domain = require('../domain')

    const ncbiDomain = new Domain({
      entity: 'Collection',
      id: this.id,
      transaction: this.transaction,
    })

    const { domain, model } = await ncbiDomain.executeCommand('getDetails')

    const { status, data } = await domainRequest(
      `domains/${model.domainId}/`,
      'PATCH',
      this.update(domain),
    )

    if (status === 204 && !isEmpty(this.data)) {
      let cover = {}

      if (this.fileCover instanceof Promise) {
        cover = await this.saveFilecover()

        this.data = cloneDeep({
          ...this.data,
          fileCover: cover.id || null,
        })
      } else {
        this.data = cloneDeep({
          ...this.data,
          fileCover: isEmpty(this.fileCover) ? null : model.fileCover,
        })
      }

      const updatedCollection = await Collection.query(this.transaction)
        .patch({
          ...this.data,
          settings: merge(cloneDeep(model.settings), this.data.settings),
        })
        .findOne({ id: this.id })
        .returning('*')

      // check and update if needed
      await this.updateComponentsOrder(updatedCollection, model)

      // check and delete if needed
      await this.deleteBookCover(updatedCollection, model)

      const collectionResult = await Collection.query(this.transaction).findOne(
        {
          id: model.id,
        },
      )

      // eslint-disable-next-line no-return-await
      return await collectionResult.getFile(this.transaction)
    }

    if (status === 400) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    throw new Error('Could not update Collection domain')
  }

  groupBooksBy() {
    return this.data.settings.group_books_by === 'customGroupTitles'
      ? 'yes'
      : 'no'
  }

  collectionGroup() {
    if (this.data.settings.group_books === false) return 'NONE'
    if (this.data.settings.group_books_by === 'customGroupTitles') return 'NONE'
    return this.data.settings.group_books_by
  }

  update(domain) {
    const properties = {}

    // eslint-disable-next-line no-restricted-syntax
    for (const key of Object.keys(this.ncbi.properties)) {
      properties[key] = get(this, this.ncbi.properties[key], false)
    }

    domain.properties = { ...domain.properties, ...properties }

    domain.attributes = domain.attributes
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

    return domain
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
