/* eslint-disable no-plusplus */

const config = require('config')
const { UserInputError } = require('apollo-server-express')
const merge = require('lodash/merge')

const {
  Book,
  TeamMember,
  BookSettingsTemplate,
  Collection,
  Organisation,
} = require('@pubsweet/models')

const { logger } = require('@coko/server')

const { domainRequest } = require('../../../axiosService')
const DomainTranslation = require('../../../domainTranslation/domainTranslation')
const notify = require('../../../notify')
const { makeRandomString } = require('../../../../_helpers')

class CreateCommand {
  // eslint-disable-next-line class-methods-use-this
  title() {
    return 'Book Create Command'
  }

  constructor({ transaction, user, ...data }) {
    this.data = {
      ...data,
    }

    this.userId = user
    this.transaction = transaction
  }

  async run() {
    // CREATE BOOK
    const {
      settings: settingsAfterCreate,
      metadata: metadataAfterCreate,
      teams,
      alias,
      id,
    } = await Book.create({
      ...this.data,
      status: 'new-book',
      ownerId: this.userId,
      transaction: this.transaction,
    })

    // CREATE DOMAIN FOR BOOK
    const organisation = await Organisation.query(this.transaction).findOne({
      id: this.data.organisationId,
    })

    const submissionType = this.data.settings.chapterIndependently
      ? 'chapterProcessed'
      : 'wholeBook'

    const customTemplate = await BookSettingsTemplate.query().findOne({
      organizationId: this.data.organisationId,
      templateType: submissionType,
    })

    const cloneFrom = customTemplate
      ? customTemplate.domainName
      : config.get(`bookSettings.domainTemplates.${submissionType}.domain`)

    let domainName = `bcms${alias}`
    const useRandomString = config.get('useRandomStringForDomainNames')

    if (useRandomString) {
      domainName = makeRandomString(10)
    }

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: organisation.abbreviation,
      domain: domainName,
      title: this.data.title,
      clone_from: cloneFrom,
    })

    const { id: domainId, domain } = data.body

    if (status === 201) {
      // GET DOMAIN VALUES
      const { data: detailsData } = await domainRequest(
        `domains/${domainId}`,
        'GET',
      )

      if (detailsData.meta.status !== 'ok') {
        logger.error(detailsData.body)
        throw new Error('Get domain details request failed')
      }

      const domainData = detailsData.body

      // MERGE DOMAIN VALUES, TEMPLATE VALUES & INCOMING VALUES

      const domainValues = DomainTranslation.domainToBookSettings(domainData)

      const ownDefaultValues = config.get('bookSettings.BCMSBookDefaults')
      let ownValues

      if (customTemplate)
        ownValues = merge({}, ownDefaultValues, customTemplate.values)
      else ownValues = ownDefaultValues

      const incomingValues = {
        metadata: metadataAfterCreate,
        settings: settingsAfterCreate,
      }

      const valuesToStore = merge(domainValues, ownValues, incomingValues)

      // UPDATE BOOK SETTINGS ACCORDING TO DOMAIN

      const patchData = {
        domain,
        domainId: String(domainId),
        ...valuesToStore,
      }

      const book = await Book.query(this.transaction)
        .patch(patchData)
        .findById(id)
        .returning('*')

      // HANDLE BOOK BELONGING TO COLLECTION
      if (this.data.collectionId) {
        const currentCollection = await Collection.query(
          this.transaction,
        ).findOne({
          id: this.data.collectionId,
        })

        currentCollection.books.push(book.id)

        await Collection.query(this.transaction)
          .patch({
            books: currentCollection.books,
          })
          .where('id', this.data.collectionId)

        await book.updateCollectionStatus(this.transaction)
      }

      /* FIND EDITOR TEAM AND ASSIGN CURRENT USER TO THE CREATED BOOK */
      const teamEditor = teams.find(team => team.role === 'editor')

      if (this.userId) {
        await TeamMember.query(this.transaction).insert({
          status: 'enabled',
          teamId: teamEditor.id,
          userId: this.userId,
        })

        notify('bookCreated', {
          bookTitle: book.title,
          organisationId: book.organisationId,
          userId: this.userId,
          alias,
        })
      }

      return { ...book, teams }
    }

    if (status === 400 || status === 404) {
      logger.error(JSON.stringify(data.body))
      throw new UserInputError('Book invalid User Input', data.body)
    }

    if (status >= 500) {
      logger.error(JSON.stringify(data.body))
      throw new Error('Creating ncbi Book Request failed ', data.body)
    }

    throw new Error('Could not create domain')
  }
}

module.exports = CreateCommand
