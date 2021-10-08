const {
  cloneDeep,
  // get,
  isEmpty,
  isNil,
  set,
} = require('lodash')

const { flattenKeys } = require('../../_helpers')

const BASE_MESSAGE = `Domain translation service:`

// #region HELPERS

/**
 * Takes an object and reverses the keys
 * eg. { tocSubtitle: 'toc-subtitle' } => { 'toc-subtitle': tocSubtitle }
 */

const reverseMapperCreator = original =>
  Object.keys(original).reduce((obj, currentKey) => {
    const currentValue = original[currentKey]
    /* eslint-disable-next-line no-param-reassign */
    obj[currentValue] = currentKey
    return obj
  }, {})

// #endregion HELPERS

// #region DATA MAPPING

// const domainSettings = [
//   'settings.createBookLevelPdf',
//   'settings.multiplePublishedVersions',
//   'settings.toc.tocMaxDepth',
// ]

const domainToplevelValues = ['journal_qa_status', 'live_in_pmc']
const domainPropertiesValues = ['entire_journal_open_access']

const bookSettingsToDomainMapper = {
  'metadata.openAccess': 'entire_journal_open_access',
  'settings.bookLevelAffiliationStyle': 'toc-aff-style',
  'settings.bookLevelLinks': 'book-level-links',
  'settings.bookLevelLinksMarkdown': 'book-level-links-md',
  'settings.chapterLevelAffiliationStyle': 'aff-style',
  'settings.createPdf': 'create-pdf',
  'settings.createWholebookPdf': 'create-wholebook-pdf',
  'settings.createVersionLink': 'create-version-link',
  'settings.displayObjectsLocation': 'display-objects-location',
  'settings.footnotesDecimal': 'relabel-footnotes',
  'settings.indexChaptersInPubmed': 'index-chapter-level',
  'settings.indexInPubmed': 'index-book-in-pubmed',
  'settings.multiplePublishedVersions': 'publisher-version', // or issue-versions
  'settings.qaStatus': 'journal_qa_status',
  'settings.questionAnswerStyle': 'question-answer-style',
  'settings.referenceListStyle': 'back-reference-list-style',
  'settings.releaseStatus': 'live_in_pmc',
  'settings.toc.contributors': 'toc-contributors',
  'settings.toc.documentHistory': 'toc-document-history',
  'settings.toc.subtitle': 'toc-subtitle',
  'settings.toc.allTitle': 'toc-all-title',
  'settings.toc.tocMaxDepth': 'toc-max-depth',
  'settings.tocExpansionLevel': 'toc-expansion-level',
  'settings.UKPMC': 'ukpmc-journal',
  'settings.versionLinkText': 'version-link-text',
  'settings.versionLinkUri': 'version-link-uri',
  'settings.xrefAnchorStyle': 'xref-ancor-style',

  // collection: 'book-collection-name',
  // publisher / organization: 'publisher',
  // publisherUrl: 'journal-url',
  // ignoreBookOrderFile: 'ignore-bookorder',
}

// #endregion DATA MAPPING

class DomainTranslation {
  // static translateBookSettings(data) {
  //   const onlyDomainSettings = Object.keys(flatten(data))
  //     .filter(key => domainSettings.includes(key))
  //     .reduce((obj, key) => {
  //       set(obj, mapper[key], get(data, key))

  //       if (mapper[key] === 'attributes.create-wholebook-pdf') {
  //         set(obj, 'attributes.alternate-versions-pdf-book', get(data, key))
  //       }

  //       if (mapper[key] === 'attributes.create-pdf') {
  //         set(obj, 'attributes.alternate-versions-pdf', get(data, key))
  //       }

  //       return obj
  //     }, {})

  //   // eslint-disable-next-line no-console
  //   console.log(onlyDomainSettings)
  // }

  /**
   * Reads a domain object (as fetched from the domain service) and returns an
   * object as defined by the the book model
   */
  // static domainObjectToBookSettings(domainObject) {
  //   // if (mapper[key] === 'attributes.create-wholebook-pdf') {
  //   //   set(obj, 'attributes.alternate-versions-pdf-book', get(data, key))
  //   // }

  //   // if (mapper[key] === 'attributes.create-pdf') {
  //   //   set(obj, 'attributes.alternate-versions-pdf', get(data, key))
  //   // }

  //   try {
  //     const data = {}
  //     const template = domainObject
  //     const reverseMapper = reverseMapperCreator(bookSettingsToDomainMapper)

  //     domainPropertiesValues.forEach(key => {
  //       const mappedKey = reverseMapper[key]
  //       if (mappedKey) set(data, mappedKey, template.properties[key])
  //     })

  //     domainToplevelValues.forEach(key => {
  //       const mappedKey = reverseMapper[key]
  //       if (mappedKey) set(data, mappedKey, template[key])
  //     })

  //     template.attributes.forEach(attribute => {
  //       const mappedKey = reverseMapper[attribute.name]

  //       if (mappedKey) {
  //         let value = data[attribute.value]

  //         if (attribute.datatype === 'boolean') {
  //           if (attribute.value === 'yes') value = true
  //           if (attribute.value === 'no') value = false
  //         }

  //         set(data, mappedKey, value)
  //       }
  //     })

  //     return data
  //   } catch (error) {
  //     error.message = `${BASE_MESSAGE} Domain object to book settings: ${error}`
  //     throw error
  //   }
  // }

  /**
   * Reads the values of a BCMS-stored book settings template and returns
   * an object that is valid according to the book model
   */
  // static bookSettingsTemplateToBookSettings(template) {
  //   const data = {}
  //   const thisMapper = bookSettingsTemplateToBookSettingsMapper

  //   Object.keys(template).forEach(key => {
  //     const mappedKey = thisMapper[key]

  //     if (mappedKey) {
  //       set(data, mappedKey, template[key])
  //     }
  //   })

  //   return data
  // }

  /**
   * Reads a template and returns an object of values that comply with our
   * GraphQL API
   */
  static domainToBookSettings(template) {
    try {
      const data = {}
      const mapper = reverseMapperCreator(bookSettingsToDomainMapper)

      domainPropertiesValues.forEach(key => {
        const mappedKey = mapper[key]
        if (mappedKey) set(data, mappedKey, template.properties[key])
      })

      domainToplevelValues.forEach(key => {
        const mappedKey = mapper[key]
        if (mappedKey) set(data, mappedKey, template[key])
      })

      template.attributes.forEach(attribute => {
        const mappedKey = mapper[attribute.name]

        if (mappedKey) {
          let value = data[attribute.value]

          if (attribute.datatype === 'boolean') {
            if (attribute.value === 'yes') value = true
            if (attribute.value === 'no') value = false
          }

          set(data, mappedKey, value)
        }
      })

      return data
    } catch (error) {
      error.message = `${BASE_MESSAGE} Domain template to data: ${error}`
      throw error
    }
  }

  /**
   * Reads an object of values as they're coming from our GraphQL API
   * (for book settings templates) and returns an object that can be sent for
   * a domain update request
   */
  static createDomainUpdateObjectFromData(template, values) {
    try {
      const mapper = bookSettingsToDomainMapper

      /**
       * CLONE EXISTING
       */

      const baseTemplate = template
      const newDomainObject = cloneDeep(baseTemplate)
      const flattenedValues = flattenKeys(values)

      /**
       * BUILD VALUES THAT NEED TO BE UPDATED
       */

      // replace attributes object with update (constructed below)
      newDomainObject.attributes = []

      Object.keys(flattenedValues).forEach(key => {
        const value = flattenedValues[key]
        const keyInDomain = mapper[key]

        // disallow sending null or undefined values to API
        if (isNil(value)) return

        if (domainToplevelValues.includes(keyInDomain)) {
          newDomainObject[keyInDomain] = value
        }

        if (domainPropertiesValues.includes[keyInDomain]) {
          newDomainObject.properties[keyInDomain] = value
        }

        const attribute = baseTemplate.attributes.find(
          attr => attr.name === keyInDomain,
        )

        if (attribute) {
          const { datatype, name, restrictions } = attribute
          let valueToWrite = value

          if (datatype === 'boolean') {
            if (valueToWrite === true) valueToWrite = 'yes'
            else if (valueToWrite === false) valueToWrite = 'no'
            else throw new Error('Invalid boolean attribute type')
          }

          if (!isEmpty(restrictions)) {
            const optionToWrite = restrictions.find(
              option => option.value === valueToWrite,
            )

            if (!optionToWrite)
              throw new Error(
                `Value id for ${valueToWrite} not found in list of restrictions for attribute ${name}`,
              )

            newDomainObject.attributes.push({
              name,
              value: optionToWrite.id,
            })
          } else {
            newDomainObject.attributes.push({
              name,
              value: valueToWrite,
            })
          }
        }
      })

      return newDomainObject
    } catch (error) {
      error.message = `${BASE_MESSAGE} Create domain update object from data: ${error.message}`
      throw error
    }
  }
}

module.exports = DomainTranslation
