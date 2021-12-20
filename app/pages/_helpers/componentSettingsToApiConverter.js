import get from 'lodash/get'
import set from 'lodash/set'

import { reverseMapperCreator } from './conversionHelpers'

const metadataMapper = {
  title: 'title',
  subtitle: 'metadata.sub_title',
  altTitle: 'metadata.alt_title',
  label: 'metadata.chapter_number',
  chapterId: 'metadata.book_component_id',
  bcmsId: 'alias',
  language: 'metadata.language',
  dateOfPublication: 'metadata.date_publication',
  dateCreated: 'metadata.date_created',
  dateUpdated: 'metadata.date_updated',
  dateRevised: 'metadata.date_revised',
  authors: 'metadata.author',
  editors: 'metadata.editor',
  collaborativeAuthors: 'metadata.collaborativeAuthors',
}

const settingsMapper = {
  openAccess: 'metadata.openAccess',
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
 * As it exists in the component settings form => As it is valid in the API
 */
const componentSettingsToComponentAPI = values => {
  return converter(values, settingsMapper)
}

/**
 * As it exists in the API => As it is valid in the component settings form
 */
const componentAPIToComponentSettings = values => {
  const reverseMapper = reverseMapperCreator(settingsMapper)
  return converter(values, reverseMapper, true)
}

/**
 * As it exists in the component metadata form => As it is valid in the API
 */
const componentMetadataToComponentAPI = values => {
  const modifiedValues = { ...values }

  if (modifiedValues.publicationDateType) {
    const [
      dateType,
      datePublicationFormat,
    ] = modifiedValues.publicationDateType.split('-')

    modifiedValues.dateType = dateType
    modifiedValues.datePublicationFormat = datePublicationFormat
    delete modifiedValues.publicationDateType
  }

  return converter(modifiedValues, metadataMapper)
}

/**
 * As it exists in the API => As it is valid in the component metadata form
 */
const componentAPIToComponentMetadata = values => {
  const reverseMapper = reverseMapperCreator(metadataMapper)
  const transformed = converter(values, reverseMapper, true)

  if (!transformed.dateType || !transformed.datePublicationFormat) {
    transformed.publicationDateType = null
  } else {
    transformed.publicationDateType = `${transformed.dateType}-${transformed.datePublicationFormat}`
  }

  delete transformed.dateType
  delete transformed.datePublicationFormat

  return transformed
}

export {
  componentSettingsToComponentAPI,
  componentAPIToComponentSettings,
  componentMetadataToComponentAPI,
  componentAPIToComponentMetadata,
}
