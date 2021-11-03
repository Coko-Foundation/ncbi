import get from 'lodash/get'
import set from 'lodash/set'
import isNil from 'lodash/isNil'

const nestedObjectList = ['collection', 'publisher']

const mapper = {
  addBodyToParts: 'settings.toc.add_body_to_parts',
  bookLevelAffiliationStyle: 'settings.bookLevelAffiliationStyle',
  bookLevelLinks: 'settings.bookLevelLinks',
  bookLevelLinksMarkdown: 'settings.bookLevelLinksMarkdown',
  chapterLevelAffiliationStyle: 'settings.chapterLevelAffiliationStyle',
  citationSelfUrl: 'settings.citationSelfUrl',
  specialPublisherLinkText: 'settings.specialPublisherLinkText',
  specialPublisherLinkUrl: 'settings.specialPublisherLinkUrl',
  conversionWorkflow: 'workflow',
  citationType: 'settings.citationType',
  collection: 'collection',
  createBookLevelPdf: 'settings.createWholebookPdf',
  createChapterLevelPdf: 'settings.createPdf',
  createVersionLink: 'settings.createVersionLink',
  displayBookLevelPdf: 'settings.alternateVersionsPdfBook',
  displayChapterLevelPdf: 'settings.alternateVersionsPdf',
  displayHeadingLevel: 'settings.toc.tocMaxDepth',
  displayObjectsLocation: 'settings.displayObjectsLocation',
  footnotesDecimal: 'settings.footnotesDecimal',
  groupChaptersInParts: 'settings.toc.group_chapters_in_parts',
  indexChaptersInPubmed: 'settings.indexChaptersInPubmed',
  indexInPubmed: 'settings.indexInPubmed',
  orderChaptersBy: 'settings.toc.order_chapters_by',
  publisher: 'settings.publisher',
  publisherUrl: 'settings.publisherUrl',
  questionAnswerStyle: 'settings.questionAnswerStyle',
  referenceListStyle: 'settings.referenceListStyle',
  requireApprovalByOrgAdminOrEditor: 'settings.approvalOrgAdminEditor',
  requireApprovalByPreviewers: 'settings.approvalPreviewer',
  supportMultiplePublishedVersions: 'settings.multiplePublishedVersions',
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
// openAccessStatus: 'metadata.openAccess',
// qaStatus: null,
// releaseStatus: false,

// contentType: null,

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
      const value = values[key]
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

    const mappedKey = thisMapper[key]

    // Some fields will return an object
    // eg. publisher = { id: '1', ...otherProperties }
    // Capture the id and pass it down
    if (nestedObjectList.includes(mappedKey) && value && value.id) {
      formValues[mappedKey] = value.id
    } else {
      formValues[mappedKey] = value
    }
  })

  const { chapterIndependently } = values.settings

  if (!isNil(chapterIndependently)) {
    if (chapterIndependently) {
      formValues.submissionType = 'chapterProcessed'
    } else {
      formValues.submissionType = 'wholeBook'
    }
  }

  return formValues
}
