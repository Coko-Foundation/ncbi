const { cloneDeep, get, isEmpty, isNil, set } = require('lodash')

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

// https://stackoverflow.com/questions/19098797/fastest-way-to-flatten-un-flatten-nested-json-objects/19101235#19101235
const flatten = data => {
  const result = {}

  const recurse = (cur, prop) => {
    if (Object(cur) !== cur) {
      result[prop] = cur
    } else if (Array.isArray(cur)) {
      cur.forEach(i => recurse(cur[i], `${prop}[${i}]`))
      if (cur.length === 0) result[prop] = []
    } else {
      let empty = true

      Object.keys(cur).forEach(p => {
        empty = false
        recurse(cur[p], prop ? `${prop}.${p}` : p)
      })

      if (empty && prop) result[prop] = {}
    }
  }

  recurse(data, '')
  return result
}

// #endregion HELPERS

// #region DATA MAPPING

// attributes: {
//   'toc-max-depth': 'data.settings.toc.tocMaxDepth',
//   'toc-contributors': 'data.settings.toc.contributors',
//   'toc-all-title': 'data.settings.toc.allTitle',
//   'toc-document-history': 'data.settings.toc.documentHistory',
//   'toc-sub-title': 'data.settings.toc.subtitle',
//   'ignore-bookorder': 'data.settings.ignoreBookOrderFile',
//   'issue-versions': 'data.settings.multiplePublishedVersions',
//   'alternate-versions-pdf-book': 'data.wholeBook',
//   'alternate-versions-pdf': 'data.eachChapter',
//   'create-wholebook-pdf': 'data.wholeBook',
//   'create-pdf': 'data.eachChapter',
//   'ukpmc-journal': 'ncbiData.ukpmc-journal',
// },
// properties: {
//   entire_journal_open_access: 'ncbiData.entire_journal_open_access',
// },

// 'settings.multiplePublishedVersions': 'attributes.issue-versions',
// 'settings.toc.tocMaxDepth': 'attributes.toc-max-depth',

// 'settings.toc.contributors': 'attributes.toc-contributors',
// 'settings.toc.allTitle': 'attributes.toc-all-title',
// 'settings.toc.documentHistory': 'attributes.toc-document-history',
// 'settings.toc.subtitle': 'attributes.toc-sub-title',
// 'settings.ignoreBookOrderFile': 'attributes.ignore-bookorder',

// 'settings.createBookLevelPdf': 'attributes.create-wholebook-pdf',
// 'settings.createChapterLevelPdf': 'attributes.create-pdf',

const domainSettings = [
  'settings.createBookLevelPdf',
  'settings.multiplePublishedVersions',
  'settings.toc.tocMaxDepth',
]

const domainToplevelValues = ['journal_qa_status', 'live_in_pmc']
const domainPropertiesValues = ['entire_journal_open_access']

const bookSettingsToDomainMapper = {
  'settings.create-pdf': 'create-pdf',
  'settings.create-wholebook-pdf': 'create-wholebook-pdf',
  'settings.issue-versions': 'publisher-version',
  'metadata.openAccess': 'entire_journal_open_access',
  'settings.toc.toc-all-title': 'toc-all-title',
  'settings.toc.contributors': 'toc-contributors',
  'settings.toc.documentHistory': 'toc-document-history',
  'settings.toc.subtitle': 'toc-subtitle',
  'settings.toc.tocMaxDepth': 'toc-max-depth',

  // ?? unknown
  // publishPdfDownload

  // ?? ours
  // formatPublicationDate
  // formatChapterDate
  // chapterIndependently

  // ?? unneeded
  // ignoreBookOrderFile: 'ignore-bookorder',
  // collection: 'book-collection-name',

  'settings.bookLevelAffiliationStyle': 'toc-aff-style',
  'settings.bookLevelLinks': 'book-level-links',
  'settings.bookLevelLinksMarkdown': 'book-level-links-md',
  'settings.chapterLevelAffiliationStyle': 'aff-style',
  'settings.createVersionLink': 'create-version-link',
  'settings.displayObjectsLocation': 'display-objects-location',
  'settings.footnotesDecimal': 'relabel-footnotes',
  'settings.indexChaptersInPubmed': 'index-chapter-level',
  'settings.indexInPubmed': 'index-book-in-pubmed',
  // openAccessStatus: 'entire_journal_open_access',
  // publisher: 'publisher',
  // publisherUrl: 'journal-url',
  'settings.qaStatus': 'journal_qa_status',
  'settings.questionAnswerStyle': 'question-answer-style',
  'settings.referenceListStyle': 'back-reference-list-style',
  'settings.releaseStatus': 'live_in_pmc',
  // supportMultiplePublishedVersions: 'publisher-version',
  'settings.tocExpansionLevel': 'toc-expansion-level',
  'settings.UKPMC': 'ukpmc-journal',
  'settings.versionLinkText': 'version-link-text',
  'settings.versionLinkUri': 'version-link-uri',
  'settings.xrefAnchorStyle': 'xref-ancor-style',
}

const bookSettingsTemplateToBookSettingsMapper = {
  addBodyToParts: 'toc.add_body_to_parts',
  groupChaptersInParts: 'toc.group_chapters_in_parts',
  orderChaptersBy: 'toc.order_chapters_by',
  citationStyle: 'citationType',

  // 'requireApprovalByEditor',
  // 'requireApprovalByOrgAdmin',
  // There seems to be a single approvalOrgAdminEditor field ???

  requireApprovalByPreviewers: 'approvalPreviewer',
}

// Mapper between template values and domain
const mapper = {
  bookLevelAffiliationStyle: 'toc-aff-style',
  bookLevelLinks: 'book-level-links',
  bookLevelLinksMarkdown: 'book-level-links-md',
  chapterLevelAffiliationStyle: 'aff-style',
  collection: 'book-collection-name',
  createBookLevelPdf: 'create-wholebook-pdf',
  createChapterLevelPdf: 'create-pdf',
  createVersionLink: 'create-version-link',
  // displayBookLevelPdf: 'alternate-versions-pdf-book',
  displayHeadingLevel: 'toc-max-depth',
  displayObjectsLocation: 'display-objects-location',
  footnotesDecimal: 'relabel-footnotes',
  indexChaptersInPubmed: 'index-chapter-level',
  indexInPubmed: 'index-book-in-pubmed',
  openAccessStatus: 'entire_journal_open_access',
  publisher: 'publisher',
  publisherUrl: 'journal-url',
  qaStatus: 'journal_qa_status',
  questionAnswerStyle: 'question-answer-style',
  referenceListStyle: 'back-reference-list-style',
  releaseStatus: 'live_in_pmc',
  supportMultiplePublishedVersions: 'publisher-version',
  tocAltTitle: 'toc-all-title',
  tocChapterLevelDates: 'toc-document-history',
  tocContributors: 'toc-contributors',
  tocExpansionLevel: 'toc-expansion-level',
  tocSubtitle: 'toc-subtitle',
  UKPMC: 'ukpmc-journal',
  versionLinkText: 'version-link-text',
  versionLinkUri: 'version-link-uri',
  xrefAnchorStyle: 'xref-ancor-style',

  // ignoreBookOrderFile: 'ignore-bookorder',
}

// #endregion DATA MAPPING

class DomainTranslation {
  static translateBookSettings(data) {
    const onlyDomainSettings = Object.keys(flatten(data))
      .filter(key => domainSettings.includes(key))
      .reduce((obj, key) => {
        set(obj, mapper[key], get(data, key))

        if (mapper[key] === 'attributes.create-wholebook-pdf') {
          set(obj, 'attributes.alternate-versions-pdf-book', get(data, key))
        }

        if (mapper[key] === 'attributes.create-pdf') {
          set(obj, 'attributes.alternate-versions-pdf', get(data, key))
        }

        return obj
      }, {})

    // eslint-disable-next-line no-console
    console.log(onlyDomainSettings)
  }

  /**
   * Reads a domain object (as fetched from the domain service) and returns an
   * object as defined by the the book model
   */
  static domainObjectToBookSettings(domainObject) {
    // if (mapper[key] === 'attributes.create-wholebook-pdf') {
    //   set(obj, 'attributes.alternate-versions-pdf-book', get(data, key))
    // }

    // if (mapper[key] === 'attributes.create-pdf') {
    //   set(obj, 'attributes.alternate-versions-pdf', get(data, key))
    // }

    try {
      const data = {}
      const template = domainObject
      const reverseMapper = reverseMapperCreator(bookSettingsToDomainMapper)

      domainPropertiesValues.forEach(key => {
        const mappedKey = reverseMapper[key]
        if (mappedKey) set(data, mappedKey, template.properties[key])
      })

      domainToplevelValues.forEach(key => {
        const mappedKey = reverseMapper[key]
        if (mappedKey) set(data, mappedKey, template[key])
      })

      template.attributes.forEach(attribute => {
        const mappedKey = reverseMapper[attribute.name]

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
      error.message = `${BASE_MESSAGE} Domain object to book settings: ${error}`
      throw error
    }
  }

  /**
   * Reads the values of a BCMS-stored book settings template and returns
   * an object that is valid according to the book model
   */
  static bookSettingsTemplateToBookSettings(template) {
    const data = {}
    const thisMapper = bookSettingsTemplateToBookSettingsMapper

    Object.keys(template).forEach(key => {
      const mappedKey = thisMapper[key]

      if (mappedKey) {
        set(data, mappedKey, template[key])
      }
    })

    return data
  }

  /**
   * Reads a template and returns an object of values that comply with our
   * GraphQL API
   */
  static domainTemplateToData(template) {
    try {
      const data = {}
      const reverseMapper = reverseMapperCreator(mapper)

      domainPropertiesValues.forEach(key => {
        const mappedKey = reverseMapper[key]
        if (mappedKey) data[mappedKey] = template.properties[key]
      })

      domainToplevelValues.forEach(key => {
        const mappedKey = reverseMapper[key]
        if (mappedKey) data[mappedKey] = template[key]
      })

      template.attributes.forEach(attribute => {
        const mappedKey = reverseMapper[attribute.name]

        if (mappedKey) {
          let value = data[attribute.value]

          if (attribute.datatype === 'boolean') {
            if (attribute.value === 'yes') value = true
            if (attribute.value === 'no') value = false
          }

          data[mappedKey] = value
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
  static createDomainUpdateObjectFromData(data) {
    try {
      const { template, values } = data

      /**
       * CLONE EXISTING
       */

      const baseTemplate = template
      const newDomainObject = cloneDeep(baseTemplate)

      /**
       * BUILD VALUES THAT NEED TO BE UPDATED
       */

      // replace attributes object with update (constructed below)
      newDomainObject.attributes = []

      Object.keys(values).forEach(key => {
        const value = values[key]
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
              valueToWrite,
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
