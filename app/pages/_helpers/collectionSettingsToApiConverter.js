import get from 'lodash/get'
import set from 'lodash/set'

import { reverseMapperCreator } from './conversionHelpers'

const settingsMapper = {
  citationSelfUrl: 'settings.citationSelfUrl',
  groupBooksBy: 'settings.groupBooksBy',
  groupBooksOnTOC: 'settings.groupBooks',
  openAccess: 'metadata.openAccess',
  orderBooksBy: 'settings.orderBooksBy',
  publisherUrl: 'settings.publisherUrl',
  requireApprovalByOrgAdminOrEditor: 'settings.approvalOrgAdminEditor',
  tocContributors: 'settings.toc.contributors',
  tocFullBookCitations: 'settings.toc.fullBookCitations',
  UKPMC: 'settings.UKPMC',
}

const converter = (values, mapper, reverse) => {
  const output = {}

  Object.keys(reverse ? mapper : values).forEach(key => {
    const mappedKey = mapper[key]

    if (mappedKey) {
      const value = get(values, key)
      set(output, mappedKey, value)
    }
  })

  return output
}

/**
 * As it exists in the collection settings form => As it is valid in the API
 */
const collectionSettingsToCollectionAPI = values => {
  return converter(values, settingsMapper)
}

/**
 * As it exists in the collection settings form => As it is valid in the API
 */
const collectionAPIToCollectionSettings = values => {
  const reverseMapper = reverseMapperCreator(settingsMapper)
  return converter(values, reverseMapper, true)
}

export { collectionSettingsToCollectionAPI, collectionAPIToCollectionSettings }
