/* eslint-disable no-param-reassign */
const { UserInputError } = require('apollo-server-express')
const omit = require('lodash/omit')
const merge = require('lodash/merge')
const mergeWith = require('lodash/mergeWith')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')

const { Collection, BookComponent, File } = require('@pubsweet/models')
const db = require('@pubsweet/db-manager/src/db')

const FileService = require('../../../file/fileService')
const DomainTranslation = require('../../../domainTranslation/domainTranslation')
const DivisionService = require('../../../division/divisionService')
const BookComponentOrder = require('../../../bookComponent/bookComponentOrder')
const { domainRequest } = require('../../../axiosService')
const { model: Events } = require('../../../events/eventService')
const notify = require('../../../notify')

class UpdateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Domain Collection Update Command'
  }

  constructor(data) {
    this.id = data.id

    this.data = omit(data.input, ['fileCover', 'transaction'])
    this.fileCover = data.input && data.input.fileCover
    this.ncbiData = data.ncbiData
    this.transaction = data.transaction
    this.user = data.user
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
      let cover = null

      if (this.fileCover) {
        const { filename, createReadStream: stream } = await this.fileCover

        cover = await FileService.write({
          filename,
          stream: stream(),
          category: 'cover',
        })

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

      const { settings, metadata, ...otherFields } = this.data

      const patchData = {
        ...otherFields,
        settings: merge(cloneDeep(model.settings), this.data.settings),
        metadata: mergeWith(
          {},
          model.metadata,
          this.data.metadata,
          // merge objects, but replace arrays with incoming
          (_, newValue) => (Array.isArray(newValue) ? newValue : undefined),
        ),
      }

      const updatedCollection = await Collection.query(
        this.transaction,
      ).patchAndFetchById(this.id, patchData)

      // These settings need to apply to all books that belong to the collection
      // If you edit which settings do that, make sure to also update the path
      // where a book is added to a collection, as it should inherit the collection's settings
      const settingsThatApplyToAllCollectionBooks = ['approvalOrgAdminEditor']

      await Promise.all(
        settingsThatApplyToAllCollectionBooks.map(async setting => {
          const originalValue = model.settings[setting]
          const newValue = updatedCollection.settings[setting]

          let updateQuery = `
            UPDATE books
            SET settings = jsonb_set(settings, '{${setting}}', '${newValue}'::jsonb)
            WHERE collection_id = '${this.id}'
          `

          if (setting === 'approvalOrgAdminEditor') {
            updateQuery += ` AND settings @> '{ "chapterIndependently": false }'`
          }

          if (originalValue !== newValue) {
            await db.raw(updateQuery)
          }
        }),
      )

      // check and update if needed
      await this.updateComponentsOrder(updatedCollection, model)

      // check and delete if needed
      await this.deleteBookCover(updatedCollection, model)

      const collectionResult = await Collection.query(this.transaction).findOne(
        {
          id: model.id,
        },
      )

      if (collectionResult) {
        // The MetadataForm doesn't set the 'settings' dictionary in the incoming data
        // We don't want to send an email if the user changed "Settings" , only "Metadata" changes should get an email.

        if (settings === undefined) {
          notify('collectionMetadataUpdated', {
            collectionTitle: collectionResult.title,
            organisationId: collectionResult.organisationId,
            userId: this.user,
            alias: collectionResult.alias,
          })
        }

        Events.notify('CollectionUpdated', {
          domains: [collectionResult.alias],
          cover,
        })
      }

      return collectionResult
    }

    if (status === 400) {
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status === 500) {
      throw new Error('Creating ncbi Book Request failed', data.body)
    }

    throw new Error('Could not update Collection domain')
  }

  update(domain) {
    return DomainTranslation.createCollectionDomainUpdateObjectFromData(
      domain,
      this.data,
    )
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
