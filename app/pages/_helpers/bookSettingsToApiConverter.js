import get from 'lodash/get'
import set from 'lodash/set'
import isNil from 'lodash/isNil'

const mapper = {
  addBodyToParts: 'settings.toc.add_body_to_parts',
  bookLevelAffiliationStyle: 'settings.bookLevelAffiliationStyle',
  bookLevelLinks: 'settings.bookLevelLinks',
  bookLevelLinksMarkdown: 'settings.bookLevelLinksMarkdown',
  chapterLevelAffiliationStyle: 'settings.chapterLevelAffiliationStyle',
  conversionWorkflow: 'workflow',
  citationStyle: 'settings.citationType',
  createBookLevelPdf: 'settings.wholeBook',
  createVersionLink: 'settings.createVersionLink',
  displayHeadingLevel: 'settings.toc.tocMaxDepth',
  footnotesDecimal: 'settings.footnotesDecimal',
  displayObjectsLocation: 'settings.displayObjectsLocation',
  groupChaptersInParts: 'settings.toc.group_chapters_in_parts',
  indexChaptersInPubmed: 'settings.indexChaptersInPubmed',
  indexInPubmed: 'settings.indexInPubmed',
  openAccessStatus: 'metadata.openAccess',
  orderChaptersBy: 'settings.toc.order_chapters_by',
  questionAnswerStyle: 'settings.questionAnswerStyle',
  referenceListStyle: 'settings.referenceListStyle',
  tocAltTitle: 'settings.toc.allTitle',
  tocChapterLevelDates: 'settings.toc.documentHistory',
  tocContributors: 'settings.toc.contributors',
  tocExpansionLevel: 'settings.tocExpansionLevel',
  tocSubtitle: 'settings.toc.subtitle',
  UKPMC: 'settings.UKPMC',
  versionLinkText: 'settings.versionLinkText',
  versionLinkUri: 'settings.versionLinkUri',
  xrefAnchorStyle: 'settings.xrefAnchorStyle',
}

// NOT NEEDED ??
// collection: null,
// contentType: null,
// conversionWorkflow: null,
// publisher: null,
// publisherUrl: '',
// submissionType: null,
// template: '',

// NOT IN API ??
// createChapterLevelPdf: false,

// qaStatus: null,
// releaseStatus: false,
// requireApprovalByEditor: false,
// requireApprovalByOrgAdmin: false,
// requireApprovalByPreviewers: false,
// supportMultiplePublishedVersions: false,

const reverseMapperCreator = original =>
  Object.keys(original).reduce((obj, currentKey) => {
    const currentValue = original[currentKey]
    /* eslint-disable-next-line no-param-reassign */
    obj[currentValue] = currentKey
    return obj
  }, {})

/**
 * As it exists in the book settings form => As it is valid in the API
 */
export const bookSettingsToBookAPI = values => {
  const input = {}

  Object.keys(values).forEach(key => {
    const mappedKey = mapper[key]

    if (mappedKey) {
      let value = values[key]
      if (key === 'displayHeadingLevel') value = String(value)
      set(input, mappedKey, value)
    }
  })

  return input
}

/**
 * As it is coming in from the API => As it is valid in the book settings form
 */
export const bookAPIToBookSettings = values => {
  const thisMapper = reverseMapperCreator(mapper)

  const formValues = {}

  Object.keys(thisMapper).forEach(key => {
    const value = get(values, key)

    if (!isNil(value)) {
      const mappedKey = thisMapper[key]
      formValues[mappedKey] = value
    }
  })

  return formValues
}
