/* eslint-disable no-plusplus */

const config = require('config')
const { UserInputError } = require('apollo-server-express')
const cloneDeep = require('lodash/cloneDeep')
const isEmpty = require('lodash/isEmpty')
const merge = require('lodash/merge')
const set = require('lodash/set')

const {
  Book,
  TeamMember,
  BookSettingsTemplate,
  Collection,
  Organisation,
  BookComponent,
  Division,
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

    // publisher must be the org you chose in the form
    const publisherId = this.data.settings.publisher
    let publisherOrganization

    if (publisherId !== organisation.id) {
      const publisherOrg = await Organisation.query(this.transaction)
        .findById(publisherId)
        .throwIfNotFound()

      publisherOrganization = publisherOrg
    } else {
      publisherOrganization = organisation
    }

    const submissionType = this.data.settings.chapterIndependently
      ? 'chapterProcessed'
      : 'wholeBook'

    const customCollectionTemplate = await BookSettingsTemplate.query().findOne(
      {
        organizationId: this.data.organisationId,
        collectionId: this.data.collectionId || null,
        templateType: submissionType,
      },
    )

    const customOrganizationTemplate = await BookSettingsTemplate.query().findOne(
      {
        organizationId: this.data.organisationId,
        templateType: submissionType,
      },
    )

    const customTemplate =
      customCollectionTemplate || customOrganizationTemplate

    const cloneFrom = customTemplate
      ? customTemplate.domainName
      : config.get(`bookSettings.domainTemplates.${submissionType}.domain`)

    let domainName = `bcms${alias}`
    const useRandomString = config.get('useRandomStringForDomainNames')
    if (useRandomString) domainName = makeRandomString(10)

    const { status, data } = await domainRequest('domains/', 'POST', {
      publisher: publisherOrganization.abbreviation,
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

      if (!detailsData.meta || detailsData.meta.status !== 'ok') {
        logger.error(detailsData.body)
        throw new Error('Get domain details request failed')
      }

      const domainData = detailsData.body

      /**
       * WHY
       *
       * According to the 'clonechapterprocess' template, the default values
       * for 'createPdf' and 'alternateVersionsPdf' are no and yes respectively.
       * However if a chapter processed book is of the 'word' workflow or if it
       * is of funded content type 'authorManuscript', those settings must be
       * in sync with each other. To accommodate that, on book creation, under
       * the above conditions, we set 'createPdf' manually to true.
       *
       * This unfortunately results in an extra call to the domain service.
       * What we don't do is refetch the data from the domain after the patch,
       * assumming that if the patch had failed to set the right value, it
       * would have thrown an error.
       *
       * By not refetching the data however, there is an edge case that the
       * patch silently failed, and we have set a value on our db that is
       * potentially different than the domain service.
       * Any subsequent patch (eg. by saving the settings) would fix that.
       */

      const extraPatchData = {}
      const isChapterProcessed = submissionType === 'chapterProcessed'
      const isWholeBook = submissionType === 'wholeBook'
      const isWordWorkflow = this.data.workflow === 'word'

      const isAuthorManuscript =
        this.data.settings.fundedContentType === 'authorManuscript'

      if (isChapterProcessed && (isWordWorkflow || isAuthorManuscript))
        set(extraPatchData, 'settings.createPdf', true)

      if (isWholeBook && isAuthorManuscript)
        set(extraPatchData, 'settings.createWholebookPdf', true)

      if (!isEmpty(extraPatchData)) {
        const extraPatchDomainData = DomainTranslation.createBookDomainUpdateObjectFromData(
          domainData,
          extraPatchData,
        )

        const { data: updatedData } = await domainRequest(
          `domains/${domainId}/`,
          'PATCH',
          extraPatchDomainData,
        )

        if (updatedData.meta && updatedData.meta.status !== 'ok') {
          logger.error(updatedData.body)
          throw new Error('Update domain request failed')
        }
      }

      // MERGE DOMAIN VALUES, TEMPLATE VALUES & INCOMING VALUES

      const domainValues = DomainTranslation.domainToBookSettings(domainData)

      const ownDefaultValues = config.get('bookSettings.BCMSBookDefaults')
      let ownValues

      if (customTemplate)
        ownValues = merge({}, ownDefaultValues, customTemplate.values)
      else ownValues = cloneDeep(ownDefaultValues)

      if (isChapterProcessed) {
        ownValues.settings.approvalOrgAdminEditor = true
      }

      const incomingValues = {
        metadata: metadataAfterCreate,
        settings: settingsAfterCreate,
      }

      const valuesToStore = merge(
        {},
        domainValues,
        ownValues,
        incomingValues,
        extraPatchData,
      )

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

      // CREATE TOC FOR CHAPTER PROCCESSED BOOKS
      if (submissionType === 'chapterProcessed') {
        const division = await Division.query(this.transaction).findOne({
          bookId: id,
          label: 'frontMatter',
        })

        await BookComponent.query(this.transaction).insertAndFetch({
          bookId: id,
          componentType: 'toc',
          status: 'unpublished',
          title: 'Table of contents',
          divisionId: division.id,
          ownerId: this.userId,
        })
      }

      // HANDLE BOOK BELONGING TO COLLECTION
      if (this.data.collectionId) {
        // make sure this runs after we've patched the book settings, as the
        // collection settings could override the existing ones
        await Collection.addBookToCollection(
          { collectionId: this.data.collectionId, bookId: book.id },
          this.transaction,
        )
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
