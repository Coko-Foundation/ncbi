const config = require('config')
const cloneDeep = require('lodash/cloneDeep')
const pickBy = require('lodash/pickBy')
const merge = require('lodash/merge')

const { logger } = require('@coko/server')
const { BookSettingsTemplate, Organisation } = require('@pubsweet/models')

const Domain = require('../../../services/CommandService/domainCommands/domain')
const DomainTranslation = require('../../../services/domainTranslation/domainTranslation')
const { domainRequest } = require('../../../services/axiosService')
const { flattenKeys, unflattenKeys } = require('../../../_helpers')

const BASE_MESSAGE = 'Book settings template resolver:'

// #region HELPERS

/**
 * Grabs a list of template settings and returns only the settings which need
 * to be stored on our db (as opposed to the domain)
 */

const ownSettings = settings => {
  const BCMSSettings = config.get('bookSettings.BCMSTemplateSettings')
  const flattened = flattenKeys(settings)
  const filtered = pickBy(flattened, (value, key) => BCMSSettings.includes(key))
  const unflattened = unflattenKeys(filtered)
  return unflattened
}

/**
 * Accepts a BookSettingsTemplate as found in the db, and returns the same
 * book settings template, but with all the values stored on the NCBI domain
 * service as well.
 */
const getTemplate = async template => {
  try {
    const { domainId } = template

    const { data: detailsData } = await domainRequest(
      `domains/${domainId}`,
      'GET',
    )

    if (detailsData.meta.status !== 'ok') {
      logger.error(detailsData.body)
      throw new Error('Get domain details request failed')
    }

    const domainTemplate = detailsData.body

    const translatedDomainValues = DomainTranslation.domainToBookSettings(
      domainTemplate,
    )

    const fullTemplate = cloneDeep(template)
    fullTemplate.values = merge({}, translatedDomainValues, fullTemplate.values)

    return fullTemplate
  } catch (error) {
    error.message = `Get template: ${error.message}`
    throw error
  }
}

// #endregion HELPERS

/**
 * If there is a stored template of type X for the organization, return that.
 * If not, return the ncbi default template for that type (as stored in the config).
 */
const getOrganizationBookSettingsTemplates = async organization => {
  try {
    const response = {}
    const types = ['chapterProcessed', 'wholeBook']
    const bcmsDefaults = config.get('bookSettings.BCMSTemplateDefaults')

    const foundTemplates = await BookSettingsTemplate.query().where({
      organizationId: organization.id,
      collectionId: null,
    })

    await Promise.all(
      types.map(async type => {
        let toReturn
        const foundTemplate = foundTemplates.find(t => t.templateType === type)

        if (foundTemplate) {
          toReturn = await getTemplate(foundTemplate)
          toReturn.isCustom = true
        } else {
          const defaultTemplate = config.get(
            `bookSettings.domainTemplates.${type}`,
          )

          const translatedTemplate = DomainTranslation.domainToBookSettings(
            defaultTemplate,
          )

          toReturn = {
            id: `${organization.id}-default-${type}`,
            isCustom: false,
            templateType: type,
            values: merge({}, bcmsDefaults, translatedTemplate),
          }
        }

        response[type] = toReturn
      }),
    )

    return response
  } catch (error) {
    logger.error(
      `${BASE_MESSAGE} Get organization book settings templates: ${error}`,
    )

    throw error
  }
}

/* eslint-disable-next-line consistent-return */
const saveBookSettingsTemplate = async (_, { input }) => {
  try {
    const { isCustom, organizationId, templateId, type, values } = input
    const settingsToStore = ownSettings(values)

    const organization = await Organisation.query()
      .findById(organizationId)
      .throwIfNotFound()

    /**
     * Create a new book settings template for this org
     */

    if (!isCustom) {
      // make sure we don't already have a template for this type
      const existingTemplate = await BookSettingsTemplate.query().findOne({
        organizationId,
        templateType: type,
      })

      if (existingTemplate)
        throw new Error(
          `A template type ${type} already exists for organization ${organizationId}, but no templateId provided!`,
        )

      // send domain data to ncbi service

      const domain = new Domain({
        data: {
          abbreviation: organization.abbreviation,
          publisherId: organization.publisherId,
          templateType: type,
          values,
        },
      })

      const domainResponse = await domain.executeCommand('createDomainTemplate')
      const { domainId, domainName } = domainResponse

      // store own data in db

      await BookSettingsTemplate.query().insert({
        organizationId,
        templateType: type,
        domainId,
        domainName,
        values: settingsToStore,
      })
    } else {
      /**
       * Update existing book settings template
       */

      const existingTemplate = await BookSettingsTemplate.query()
        .findById(templateId)
        .throwIfNotFound()

      // update data on ncbi service

      const domain = new Domain({
        data: {
          domainId: existingTemplate.domainId,
          values,
        },
      })

      await domain.executeCommand('updateDomainTemplate')

      // update own data in db

      await BookSettingsTemplate.query()
        .patch({
          values: settingsToStore,
        })
        .findById(templateId)
    }

    return organization
  } catch (error) {
    error.message = `${BASE_MESSAGE} Save template: ${error.message}`
    throw error
  }
}

module.exports = {
  Mutation: {
    saveBookSettingsTemplate,
  },
  Organisation: {
    bookSettingsTemplates: getOrganizationBookSettingsTemplates,
  },
}
