import React, { useContext, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import merge from 'lodash/merge'
import { Formik, Form, FieldArray, useFormikContext } from 'formik'
import * as yup from 'yup'
import moment from 'moment'

import { grid, th } from '@pubsweet/ui-toolkit'

import {
  EditorComponent as Editor,
  SelectComponent as Select,
  TextFieldComponent as UITextField,
  ToggleComponent as UIToggle,
  DateInputComponent as DateInput,
  Error,
} from './FormElements/FormikElements'
import Button from './common/Button'
import FormSection from './common/FormSection'
import CoverComponent from './CoverComponent'
import Granthub from './Granthub/Granthub'
import ConstantsContext from '../../app/constantsContext'
import ContributorsComponent from './Contributors/ContributorsComponent'
import Note from './Note'

// #region styled
const Wrapper = styled.div`
  margin: 0 auto;
  max-width: 800px;
  padding-bottom: 50px;
  padding-top: 20px;

  > form > div:not(:last-child) {
    margin-bottom: ${grid(2)};
  }
`

const TextField = styled(UITextField)`
  margin-bottom: 0;
`

const Toggle = styled(UIToggle)`
  max-width: 500px;
`

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: ${grid(2)};
`

const Tag = styled.div`
  background-color: gray;
  border-radius: ${th('borderRadius')};
  color: ${th('colorTextReverse')};
  display: inline-block;
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  padding: ${grid(0.25)} ${grid(0.5)};
`
// #endregion styled

// #region display & permissions
const readOnlyValues = ['sourceType', 'domain', 'bookSubmitId', 'bcmsId']
const publisherOverrideValues = ['publisherLocation', 'publisherName']

const permissionsOverrideValues = [
  'copyrightStatement',
  'openAccessLicense',
  'licenseStatement',
  'licenseType',
]

const handlePermissions = (
  key,
  variant,
  submissionType,
  readOnly,
  applyCoverFromParent,
  applyPermissionsFromParent,
  applyPublisherFromParent,
  inCollection,
  conversionWorkflow,
) => {
  if (readOnly) return false
  if (readOnlyValues.includes(key)) return false

  const isWholeBook =
    variant === 'book' &&
    submissionType === 'wholeBook' &&
    conversionWorkflow !== 'word'

  const mapper = {
    abstract: true,
    abstractGraphic: true,
    alternativeTitle: !isWholeBook,
    applyCoverToBooks: true,
    applyPermissions: true,
    applyPublisherToBooks: true,
    authors: true,
    bcmsId: false,
    bookSourceType: !inCollection,
    bookSubmitId: false,
    chapterProcessedSourceType: true,
    collaborativeAuthors: true,
    copyrightStatement: !applyPermissionsFromParent,
    cover: !applyCoverFromParent,
    dateCreated: true,
    dateOfPublication: !isWholeBook,
    dateUpdated: true,
    doi: !isWholeBook,
    domain: false,
    edition: !isWholeBook,
    editors: true,
    funding: true,
    isbn: true,
    issn: true,
    licenseStatement: !applyPermissionsFromParent,
    licenseType: !applyPermissionsFromParent,
    notes: true,
    openAccessLicense: !applyPermissionsFromParent,
    publicationDateType: !isWholeBook,
    publisherBookSeriesTitle: true,
    publisherLocation: !isWholeBook && !applyPublisherFromParent,
    publisherName: !isWholeBook && !applyPublisherFromParent,
    seriesEditors: true,
    sourceType: false,
    subtitle: !isWholeBook,
    title: !isWholeBook,
    volume: !isWholeBook,
    wholeBookSourceType: true,

    // language: false,
    // nlmId: false,
  }

  if (typeof mapper[key] === 'undefined') {
    console.error(
      `Collection metadata form permissions mapper: Requested key ${key} does not exist!`,
    )
  }

  return mapper[key]
}

const handleShow = (
  key,
  variant,
  submissionType,
  conversionWorkflow,
  isBookSeriesCollection,
  isFundedCollection,
) => {
  const isBook = variant === 'book'
  const isCollection = variant === 'collection'

  const isChapterProcessed =
    isBook &&
    (submissionType === 'chapterProcessed' || conversionWorkflow === 'word')

  // const isWholeBook = isBook && submissionType === 'wholeBook'
  const isWord = isBook && conversionWorkflow === 'word'
  const isXML = isBook && conversionWorkflow === 'xml'
  const isPdf = isBook && conversionWorkflow === 'pdf'

  const mapper = {
    abstract: isCollection || isChapterProcessed,
    abstractGraphic: isWord,
    alternativeTitle: isBook,
    applyCoverToBooks: isCollection,
    applyPermissions: isCollection && isBookSeriesCollection,
    applyPublisherToBooks: isCollection && isBookSeriesCollection,
    authors: isChapterProcessed,
    bcmsId: isBook,
    bookSourceType: isBook,
    bookSubmitId: isXML || isPdf,
    chapterProcessedSourceType: isCollection,
    collaborativeAuthors: isCollection || isChapterProcessed,
    copyrightStatement: isCollection || isChapterProcessed,
    cover: true,
    dateCreated: isChapterProcessed,
    dateOfPublication: true,
    dateUpdated: isChapterProcessed,
    doi: isBook,
    domain: true,
    edition: isBook,
    editors: isChapterProcessed,
    funding: true,
    isbn: isChapterProcessed,
    issn: isChapterProcessed || isCollection,
    licenseStatement: isCollection || isChapterProcessed,
    licenseType: isCollection || isChapterProcessed,
    notes: isCollection || isChapterProcessed,
    openAccessLicense: isCollection || isChapterProcessed,
    publicationDateType: true,
    publisherBookSeriesTitle: isCollection && isBookSeriesCollection,
    publisherLocation: true,
    publisherName: true,
    seriesEditors: isCollection,
    sourceType: isCollection,
    subtitle: isBook,
    title: true,
    volume: isBook,
    wholeBookSourceType: isCollection,

    // language: isWholeBook,
    // nlmId: isWholeBook,

    // sections
    contributorsSection: isCollection || isChapterProcessed,
    coverSection: true,
    customMetadataSection: true,
    permissionsSection: isCollection || isChapterProcessed,
    publicationDateSection: true,
    publicationHistorySection: isChapterProcessed,
    publisherSection: true,
    titleSection: true,
  }

  if (typeof mapper[key] === 'undefined') {
    console.error(
      `Collection metadata form show mapper: Requested key ${key} does not exist!`,
    )
  }

  return mapper[key]
}
// #endregion display & permissions

// #region form-setup
const publicationDateTypeOptions = {
  printPublication: {
    label: 'Print publication',
    value: 'pub-print',
  },
  printPublicationRange: {
    label: 'Print publication range',
    value: 'pubr-print',
  },
  electronicPublication: {
    label: 'Electronic publication',
    value: 'pub-electronic',
  },
  electronicPublicationRange: {
    label: 'Electronic publication range',
    value: 'pubr-electronic',
  },
}

const {
  printPublication,
  printPublicationRange,
  electronicPublication,
  electronicPublicationRange,
} = publicationDateTypeOptions

const bookPublicationDateTypeOptions = [
  printPublication,
  printPublicationRange,
  electronicPublication,
  electronicPublicationRange,
]

const collectionPublicationDateTypeOptions = [
  printPublicationRange,
  electronicPublicationRange,
]

const sourceTypeOptions = [
  { label: 'Report', value: 'Report' },
  { label: 'Book', value: 'Book' },
  { label: 'Database', value: 'Database' },
  { label: 'Documentation', value: 'Documentation' },
]

const licenseTypeOptions = [
  { label: 'CC BY', value: 'by' },
  { label: 'CC BY-NC', value: 'by-nc' },
  { label: 'CC BY-NC-ND', value: 'by-nc-nd' },
  { label: 'CC BY-NC-SA', value: 'by-nc-sa' },
  { label: 'CC BY-ND', value: 'by-nd' },
  { label: 'CC BY-SA', value: 'by-sa' },
  { label: 'Public domain (CC0 1.0)', value: 'public-domain' },
  { label: 'Other', value: 'other' },
]

// const languageOptions = [
//   { label: 'English', value: 'en' },
//   { label: 'Spanish', value: 'es' },
// ]

const defaultInitialValues = {
  abstract: '',
  abstractGraphic: null,
  alternativeTitle: '',
  applyCoverToBooks: false,
  applyPermissions: false,
  applyPublisherToBooks: false,
  authors: [],
  bcmsId: '',
  bookSourceType: null,
  bookSubmitId: '',
  chapterProcessedSourceType: null,
  collaborativeAuthors: [],
  copyrightStatement: '',
  cover: null,
  dateCreated: { day: '', month: '', year: '' },
  dateOfPublication: {},
  dateUpdated: { day: '', month: '', year: '' },
  doi: '',
  domain: '',
  edition: '',
  editors: [],
  funding: [],
  isbn: '',
  issn: '',
  // language: '',
  licenseStatement: '',
  licenseType: null,
  // nlmId: '',
  notes: [],
  openAccessLicense: false,
  publicationDateType: null,
  publisherBookSeriesTitle: '',
  publisherLocation: '',
  publisherName: '',
  seriesEditors: [],
  sourceType: null,
  subtitle: '',
  title: '',
  volume: '',
  wholeBookSourceType: null,
}

function validateLicense(val, { parent }) {
  const { openAccessLicense } = parent

  if (openAccessLicense) {
    return !!val
  }

  return true
}

const makeValidations = (variant, submissionType) => {
  const isChapterProcessed =
    variant === 'book' && submissionType === 'chapterProcessed'

  const isCollection = variant === 'collection'

  const isWholeBook = variant === 'book' && submissionType === 'wholeBook'

  const validateEditors = rows => {
    const missing = rows.find(row => !(row.surname && row.givenName))
    if (missing) return false
    return true
  }

  const validateContributors = rows => {
    // find a field in any row that is empty
    const missing = rows.find(row => Object.keys(row).find(key => !row[key]))
    if (missing) return false
    return true
  }

  const possibleValidations = {
    title:
      (isCollection || isChapterProcessed) &&
      yup.string().required('Title is required'),

    publisherName:
      (isCollection || isChapterProcessed) &&
      yup.string().required('Publisher name is required'),
    publisherLocation:
      (isCollection || isChapterProcessed) &&
      yup.string().required('Publisher location is required'),

    publicationDateType:
      (isCollection || isChapterProcessed) &&
      yup.string().nullable().required('Publication date type is required'),
    dateCreated: yup
      .object()
      .shape({
        day: yup.string().nullable(true),
        month: yup.string().nullable(true),
        year: yup.string().nullable(true),
      })
      .test(
        'date-valid',
        'Please enter valid date',
        function validateDateOfPublication(val, { parent }) {
          const { month, year, day } = val
          if (month) return moment(month, 'MM', true).isValid()
          if (day) return moment(day, 'DD', true).isValid()
          if (year) return moment(year, 'YYYY', true).isValid()
          return true
        },
      )
      .test(
        'date-day-validation',
        'If day is provided, month and year must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { year, month, day } = val
          let isValid = false

          if (!year && !month && day) {
            isValid = moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      )
      .test(
        'date-day-year-validation',
        'If day is provided, month must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { month, year, day } = val
          let isValid = false

          if (day && year && !month) {
            isValid =
              moment(month, 'MM', true).isValid() &&
              moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      )
      .test(
        'date-month-year-validation',
        'If month is provided, year must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { month, year, day } = val
          let isValid = false

          if (!day && !year && month) {
            isValid =
              moment(month, 'MM', true).isValid() &&
              moment(year, 'YYYY', true).isValid()
          } else if (day && month) {
            isValid = moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      ),
    dateUpdated: yup
      .object()
      .shape({
        day: yup.string().nullable(true),
        month: yup.string().nullable(true),
        year: yup.string().nullable(true),
      })
      .test(
        'date-valid',
        'Please enter valid date',
        function validateDateOfPublication(val, { parent }) {
          const { month, year, day } = val
          if (month) return moment(month, 'MM', true).isValid()
          if (day) return moment(day, 'DD', true).isValid()
          if (year) return moment(year, 'YYYY', true).isValid()
          return true
        },
      )
      .test(
        'date-day-validation',
        'If day is provided, month and year must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { year, month, day } = val
          let isValid = false

          if (!year && !month && day) {
            isValid = moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      )
      .test(
        'date-day-year-validation',
        'If day is provided, month must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { month, year, day } = val
          let isValid = false

          if (day && year && !month) {
            isValid =
              moment(month, 'MM', true).isValid() &&
              moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      )
      .test(
        'date-month-year-validation',
        'If month is provided, year must be provided too.',
        function validateDayOfPublication(val, { parent }) {
          const { month, year, day } = val
          let isValid = false

          if (!day && !year && month) {
            isValid =
              moment(month, 'MM', true).isValid() &&
              moment(year, 'YYYY', true).isValid()
          } else if (day && month) {
            isValid = moment(year, 'YYYY', true).isValid()
          } else {
            isValid = true
          }

          return isValid
        },
      ),
    dateOfPublication:
      (isCollection || isChapterProcessed) &&
      yup
        .object()
        .shape({
          startMonth: yup.string().nullable(),
          startYear: yup.string().nullable(),
          endMonth: yup.string().nullable(),
          endYear: yup.string().nullable(),
        })
        .test(
          'date-required',
          'Date of publication is required',
          function validateDateOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const type = publicationDateType.split('-')[0]
            const isDate = type === 'pub'
            const isDateRange = type === 'pubr'

            let isValid = false

            // validate rage is either first year only (can include month), years range, or month-year range
            if (isDateRange) {
              const { startMonth, startYear, endMonth, endYear } = val

              if (endYear || endMonth || startMonth || startYear) {
                isValid =
                  moment(startYear, 'YYYY', true).isValid() ||
                  moment(endMonth, 'MM', true).isValid() ||
                  moment(endYear, 'YYYY', true).isValid() ||
                  moment(startMonth, 'MM', true).isValid()
              }
            }

            if (isDate) {
              const { year, month, day } = val

              isValid =
                moment(year, 'YYYY', true).isValid() ||
                moment(month, 'MM', true).isValid() ||
                moment(day, 'DD', true).isValid()
            }

            return isValid
          },
        )
        .test(
          'date-valid',
          'Enter a valid date',
          function validateDateOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            const isDateRange = publicationDateType?.split('-')[0] === 'pubr'
            if (isDateRange) return true

            const { day, month } = val
            if (month) return moment(month, 'MM', true).isValid()
            if (day) return moment(day, 'DD', true).isValid()
            return true
          },
        )
        .test(
          'date-day-validation',
          'If day is provided, month and year must be provided too.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { day, month, year } = val
            const type = publicationDateType.split('-')[0]
            const isDate = type === 'pub'
            let isValid = false

            if (isDate) {
              if (!year && !month && day) {
                isValid = moment(year, 'YYYY', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        )
        .test(
          'date-day-validation',
          'If day is provided, month must be provided too.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { day, month, year } = val
            const type = publicationDateType.split('-')[0]
            const isDate = type === 'pub'
            let isValid = false

            if (isDate) {
              if (day && year && !month) {
                isValid =
                  moment(month, 'MM', true).isValid() &&
                  moment(year, 'YYYY', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        )
        .test(
          'date-month-year-validation',
          'If month is provided, year must be provided too.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { day, month, year } = val
            const type = publicationDateType.split('-')[0]
            const isDate = type === 'pub'
            let isValid = false

            if (isDate) {
              if (!day && !year && month) {
                isValid =
                  moment(month, 'MM', true).isValid() &&
                  moment(year, 'YYYY', true).isValid()
              } else if (day && month) {
                isValid = moment(year, 'YYYY', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        )
        .test(
          'start-year-validation',
          'The year the publication range starts is required.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { startMonth, startYear, endMonth, endYear } = val

            const type = publicationDateType.split('-')[0]
            const isDateRange = type === 'pubr'
            let isValid = false

            if (isDateRange) {
              if (!startMonth && !startYear && !endMonth && endYear) {
                isValid =
                  moment(endYear, 'YYYY', true).isValid() &&
                  moment(startYear, 'YYYY', true).isValid()
              } else if (!startMonth && !startYear && endMonth && endYear) {
                isValid =
                  moment(startYear, 'YYYY', true).isValid() &&
                  moment(startMonth, 'MM', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        )
        .test(
          'start-end-month-validation',
          'Year of publication is required.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { startMonth, startYear, endMonth, endYear } = val

            const type = publicationDateType.split('-')[0]
            const isDateRange = type === 'pubr'
            let isValid = false

            if (isDateRange) {
              if ((startMonth || endMonth) && !startYear && !endYear) {
                isValid =
                  moment(endYear, 'YYYY', true).isValid() &&
                  moment(startYear, 'YYYY', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        )
        .test(
          'start-month-end-month-validation',
          'If month is provided, year must be provided too.',
          function validateDayOfPublication(val, { parent }) {
            const { publicationDateType } = parent
            if (!publicationDateType) return false

            const { startMonth, startYear, endMonth, endYear } = val

            const type = publicationDateType.split('-')[0]
            const isDateRange = type === 'pubr'
            let isValid = false

            if (isDateRange) {
              if (endMonth && startYear && !startMonth && !endYear) {
                isValid =
                  moment(startMonth, 'MM', true).isValid() &&
                  moment(endYear, 'YYYY', true).isValid()
              } else if (!endMonth && !startYear && startMonth && endYear) {
                isValid =
                  moment(endMonth, 'MM', true).isValid() &&
                  moment(startYear, 'YYYY', true).isValid()
              } else if (endMonth && !startYear && startMonth && endYear) {
                isValid = moment(startYear, 'YYYY', true).isValid()
              } else if (endMonth && startYear && startMonth && !endYear) {
                isValid = moment(endYear, 'YYYY', true).isValid()
              } else {
                isValid = true
              }
            } else {
              isValid = true
            }

            return isValid
          },
        ),

    bookSourceType:
      (isChapterProcessed || isWholeBook) &&
      yup.string().nullable().required('Book source type is required'),
    chapterProcessedSourceType:
      isCollection &&
      yup
        .string()
        .nullable()
        .required('Chapter processed source type is required'),
    wholeBookSourceType:
      isCollection &&
      yup.string().nullable().required('Whole book source type is required'),
    licenseType:
      (isCollection || isChapterProcessed) &&
      yup
        .string()
        .nullable()
        .test(
          'license-type-valid',
          'License type is required',
          validateLicense,
        ),
    licenseStatement:
      (isCollection || isChapterProcessed) &&
      yup
        .string()
        .nullable()
        .test(
          'license-statement-valid',
          'License statement is required',
          validateLicense,
        ),
    notes:
      (isCollection || isChapterProcessed) &&
      yup
        .array()
        .of(yup.object())
        .test(
          'notes-required-fields',
          'Please fill out all required fields',
          function validateNotes(val) {
            const missing = val.find(note => !note.type || !note.description)
            if (missing) return false
            return true
          },
        ),

    seriesEditors:
      isCollection &&
      yup
        .array()
        .of(yup.object())
        .test(
          'series-editors-test',
          'Please fill out all given names and surnames',
          validateEditors,
        ),
    collaborativeAuthors:
      (isCollection || isChapterProcessed) &&
      yup
        .array()
        .of(yup.object())
        .test(
          'collaborative-authors-test',
          'Please fill out all fields',
          validateContributors,
        ),
    authors:
      isChapterProcessed &&
      yup
        .array()
        .of(yup.object())
        .test(
          'authors-test',
          'Please fill out all given names and surnames',
          validateEditors,
        ),
    editors:
      isChapterProcessed &&
      yup
        .array()
        .of(yup.object())
        .test(
          'editors-test',
          'Please fill out all given names and surnames',
          validateEditors,
        ),

    funding: yup
      .array()
      .of(yup.object())
      .test(
        'grants-empty-row',
        'All grant rows must have an award ID or be deleted',
        val => !val.find(row => !row.number),
      )
      .test(
        'grants-duplicate',
        'Each grant row must have a unique award ID',
        val => {
          const numbers = val.map(row => row.number)
          const deduped = new Set(numbers)
          return !(deduped.size < numbers.length)
        },
      ),
  }

  const relevantValidations = Object.keys(possibleValidations)
    .filter(key => !!possibleValidations[key])
    .reduce(
      (newObj, key) =>
        Object.assign(newObj, { [key]: possibleValidations[key] }),
      {},
    )

  return yup.object().shape(relevantValidations)
}
// #endregion form-setup

const CollectionMetadataForm = props => {
  const {
    className,

    applyCoverFromParent,
    applyPermissionsFromParent,
    applyPublisherFromParent,
    conversionWorkflow,
    inCollection,
    initialFormValues,
    innerRef,
    isBookSeriesCollection,
    isFundedCollection,
    isSaving,
    onSubmit,
    searchGranthub,
    showSubmitButton,
    submissionType,
    submitButtonLabel,
    variant,
    readonly,
  } = props

  const { s } = useContext(ConstantsContext)
  const initialValues = merge({}, defaultInitialValues, initialFormValues)
  const readOnly = isSaving || readonly

  const validations = makeValidations(variant, submissionType)

  const isWholeBook =
    variant === 'book' &&
    submissionType === 'wholeBook' &&
    conversionWorkflow !== 'word'

  const titleSectionLabel =
    variant === 'book' &&
    submissionType === 'wholeBook' &&
    conversionWorkflow !== 'word'
      ? 'Title & IDs'
      : 'Title, Abstract & IDs'

  let dateTypeOptions, notesVariant

  if (variant === 'collection') {
    dateTypeOptions = collectionPublicationDateTypeOptions
    notesVariant = 'collection'
  }

  if (variant === 'book') {
    dateTypeOptions = bookPublicationDateTypeOptions
    notesVariant = 'chapterProcessed'
  }

  const NoteEnhanced = noteProps => (
    <Note
      disabled={readOnly}
      isFundedCollection={isFundedCollection}
      variant={notesVariant}
      {...noteProps}
    />
  )

  const appliedTag = (
    <div>
      <Tag>Applied from collection</Tag>
    </div>
  )

  const allow = key =>
    handlePermissions(
      key,
      variant,
      submissionType,
      readOnly,
      applyCoverFromParent,
      applyPermissionsFromParent,
      applyPublisherFromParent,
      inCollection,
      conversionWorkflow,
    )

  const show = key =>
    handleShow(
      key,
      variant,
      submissionType,
      conversionWorkflow,
      isBookSeriesCollection,
      isFundedCollection,
    )

  const showGranthubApply =
    variant === 'collection' ||
    (variant === 'book' && submissionType === 'chapterProcessed')

  // Only send outside the values that are relevant in the current scenario
  const handleSubmit = values => {
    const submittedValues = Object.keys(values)
      .filter(
        key =>
          !readOnlyValues.includes(key) &&
          !(applyCoverFromParent && key === 'cover') &&
          !(
            applyPublisherFromParent && publisherOverrideValues.includes(key)
          ) &&
          !(
            applyPermissionsFromParent &&
            permissionsOverrideValues.includes(key)
          ) &&
          show(key),
      )
      .reduce((obj, key) => {
        /* eslint-disable-next-line no-param-reassign */
        obj[key] = values[key]
        return obj
      }, {})

    onSubmit && onSubmit(submittedValues)
  }

  return (
    <Wrapper className={className}>
      <Formik
        initialValues={initialValues}
        innerRef={innerRef}
        onSubmit={handleSubmit}
        validationSchema={validations}
      >
        {formProps => {
          const { setFieldValue, values, errors } = formProps

          const transformedLicenseTypeOptions = values.openAccessLicense
            ? licenseTypeOptions
            : licenseTypeOptions.map(option => ({
                ...option,
                isDisabled: option.value !== 'other',
              }))

          const handleCoverChange = file => setFieldValue('cover', file)

          const handleAbstractChange = file =>
            setFieldValue('abstractGraphic', file)

          const handleOpenAccessChange = val => {
            if (values.licenseType !== 'other') {
              setFieldValue('licenseType', null)
            }
          }

          const handleClickContributors = (name, val) => {
            setFieldValue(name, val)
          }

          const handleAddNote = () => {
            const emptyNote = {
              type: null,
              title: null,
              description: '',
            }

            setFieldValue('notes', [...values.notes, emptyNote])
          }

          const getFieldErrorNames = formikErrors => {
            const transformObjectToDotNotation = (
              obj,
              prefix = '',
              result = [],
            ) => {
              Object.keys(obj).forEach(key => {
                const value = obj[key]
                if (!value) return

                const nextKey = prefix ? `${prefix}.${key}` : key

                if (typeof value === 'object') {
                  transformObjectToDotNotation(value, nextKey, result)
                } else {
                  result.push(nextKey)
                }
              })

              return result
            }

            return transformObjectToDotNotation(formikErrors)
          }

          const ScrollToFieldError = ({
            scrollBehavior = { behavior: 'smooth', block: 'center' },
          }) => {
            const { submitCount, isValid } = useFormikContext()

            useEffect(() => {
              if (isValid) return

              const fieldErrorNames = getFieldErrorNames(errors)
              if (fieldErrorNames.length <= 0) return

              const element = document.querySelector(
                `[name='${fieldErrorNames[0]}']`,
              )

              if (!element) return

              // Scroll to first known error into view
              element.scrollIntoView(scrollBehavior)
            }, [submitCount])

            return null
          }

          return (
            <Form noValidate>
              <ScrollToFieldError />
              {show('coverSection') && (
                <FormSection label="Cover">
                  {applyCoverFromParent && appliedTag}

                  {show('cover') && (
                    <CoverComponent
                      disabled={!allow('cover')}
                      imageName={values.cover?.name}
                      imageUrl={values.cover?.url}
                      onChange={handleCoverChange}
                      placeholder={s('form.dropCover')}
                    />
                  )}

                  {show('applyCoverToBooks') && (
                    <Toggle
                      description={s(
                        'fieldDescriptions.metadataForm.applyCoverToBooks',
                      )}
                      disabled={!allow('applyCoverToBooks')}
                      field={{
                        name: 'applyCoverToBooks',
                        value: values.applyCoverToBooks,
                      }}
                      form={formProps}
                      label={s('form.applyCoverToBooks')}
                      locked
                      lockPosition="left"
                    />
                  )}
                </FormSection>
              )}

              {show('titleSection') && (
                <FormSection label={titleSectionLabel}>
                  {show('title') &&
                    (isWholeBook ? (
                      <TextField
                        disabled={!allow('title')}
                        field={{ name: 'title', value: values.title }}
                        form={formProps}
                        label={s('form.title')}
                        required={allow('title')}
                      />
                    ) : (
                      <Editor
                        disabled={!allow('title')}
                        editorType="inline"
                        field={{ name: 'title', value: values.title }}
                        form={formProps}
                        label={s('form.title')}
                        required={allow('title')}
                      />
                    ))}

                  {show('subtitle') &&
                    (isWholeBook ? (
                      <TextField
                        disabled={!allow('subtitle')}
                        field={{ name: 'subtitle', value: values.subtitle }}
                        form={formProps}
                        label={s('form.subtitle')}
                      />
                    ) : (
                      <Editor
                        disabled={!allow('subtitle')}
                        editorType="inline"
                        field={{ name: 'subtitle', value: values.subtitle }}
                        form={formProps}
                        label={s('form.subtitle')}
                      />
                    ))}

                  {show('alternativeTitle') &&
                    (isWholeBook ? (
                      <TextField
                        disabled={!allow('alternativeTitle')}
                        field={{
                          name: 'alternativeTitle',
                          value: values.alternativeTitle,
                        }}
                        form={formProps}
                        label={s('form.alternativeTitle')}
                      />
                    ) : (
                      <Editor
                        disabled={!allow('alternativeTitle')}
                        editorType="inline"
                        field={{
                          name: 'alternativeTitle',
                          value: values.alternativeTitle,
                        }}
                        form={formProps}
                        label={s('form.alternativeTitle')}
                      />
                    ))}

                  {show('edition') && (
                    <TextField
                      disabled={!allow('edition')}
                      field={{
                        name: 'edition',
                        value: values.edition,
                      }}
                      form={formProps}
                      label={s('form.edition')}
                    />
                  )}

                  {show('volume') && (
                    <TextField
                      disabled={!allow('volume')}
                      field={{
                        name: 'volume',
                        value: values.volume,
                      }}
                      form={formProps}
                      label={s('form.volume')}
                    />
                  )}

                  {/* {show('language') && (
                    <Select
                      disabled={!allow('language')}
                      field={{
                        name: 'language',
                        value: values.language,
                      }}
                      form={formProps}
                      label={s('form.language')}
                      options={languageOptions}
                      required
                    />
                  )} */}

                  {show('doi') && (
                    <TextField
                      disabled={!allow('doi')}
                      field={{
                        name: 'doi',
                        value: values.doi,
                      }}
                      form={formProps}
                      label={s('form.doi')}
                    />
                  )}

                  {show('isbn') && (
                    <TextField
                      disabled={!allow('isbn')}
                      field={{
                        name: 'isbn',
                        value: values.isbn,
                      }}
                      form={formProps}
                      label={s('form.isbn')}
                    />
                  )}

                  {show('bookSubmitId') && (
                    <TextField
                      disabled={!allow('bookSubmitId')}
                      field={{
                        name: 'bookSubmitId',
                        value: values.bookSubmitId,
                      }}
                      form={formProps}
                      label={s('form.bookSubmitId')}
                    />
                  )}

                  {show('bcmsId') && (
                    <TextField
                      disabled={!allow('bcmsId')}
                      field={{
                        name: 'bcmsId',
                        value: values.bcmsId,
                      }}
                      form={formProps}
                      label={s('form.bcmsId')}
                    />
                  )}

                  {show('domain') && (
                    <TextField
                      disabled={!allow('domain')}
                      field={{ name: 'domain', value: values.domain }}
                      form={formProps}
                      label={s('form.pmcDomainName')}
                    />
                  )}

                  {/* {show('nlmId') && (
                    <TextField
                      disabled={!allow('nlmId')}
                      field={{ name: 'nlmId', value: values.nlmId }}
                      form={formProps}
                      label={s('form.nlmIdName')}
                    />
                  )} */}

                  {show('publisherBookSeriesTitle') && (
                    <Editor
                      disabled={!allow('publisherBookSeriesTitle')}
                      editorType="inline"
                      field={{
                        name: 'publisherBookSeriesTitle',
                        value: values.publisherBookSeriesTitle,
                      }}
                      form={formProps}
                      label={s('form.publisherBookSeriesTitle')}
                    />
                  )}

                  {show('issn') && (
                    <TextField
                      disabled={!allow('issn')}
                      field={{ name: 'issn', value: values.issn }}
                      form={formProps}
                      label={s('form.issn')}
                    />
                  )}

                  {show('abstractGraphic') && (
                    <CoverComponent
                      disabled={!allow('abstractGraphic')}
                      imageName={values.abstractGraphic?.name}
                      imageUrl={values.abstractGraphic?.url}
                      label={s('form.abstractGraphic')}
                      onChange={handleAbstractChange}
                      placeholder={s('form.dropGraphic')}
                    />
                  )}

                  {show('abstract') && (
                    <Editor
                      disabled={!allow('abstract')}
                      editorType="abstract"
                      field={{
                        name: 'abstract',
                        value: values.abstract,
                      }}
                      form={formProps}
                      label={s('form.abstract')}
                    />
                  )}
                </FormSection>
              )}

              {show('publisherSection') && (
                <FormSection label="Publisher">
                  {applyPublisherFromParent && appliedTag}

                  {show('publisherName') && (
                    <TextField
                      disabled={!allow('publisherName')}
                      field={{
                        name: 'publisherName',
                        value: values.publisherName,
                      }}
                      form={formProps}
                      label={s('form.publisherName')}
                      required={allow('publisherName')}
                    />
                  )}

                  {show('publisherLocation') && (
                    <TextField
                      disabled={!allow('publisherLocation')}
                      field={{
                        name: 'publisherLocation',
                        value: values.publisherLocation,
                      }}
                      form={formProps}
                      label={s('form.publisherLocation')}
                      required={allow('publisherLocation')}
                    />
                  )}

                  {show('applyPublisherToBooks') && (
                    <Toggle
                      description={s(
                        'fieldDescriptions.metadataForm.applyPublisherToBooks',
                      )}
                      disabled={!allow('applyPublisherToBooks')}
                      field={{
                        name: 'applyPublisherToBooks',
                        value: values.applyPublisherToBooks,
                      }}
                      form={formProps}
                      label={s('form.applyPublisherToBooks')}
                      locked
                      lockPosition="left"
                    />
                  )}
                </FormSection>
              )}

              {show('publicationDateSection') && (
                <FormSection label="Publication date">
                  {show('publicationDateType') && (
                    <Select
                      disabled={!allow('publicationDateType')}
                      field={{
                        name: 'publicationDateType',
                        value: values.publicationDateType,
                      }}
                      form={formProps}
                      label={s('form.type')}
                      options={dateTypeOptions}
                      required={allow('publicationDateType')}
                    />
                  )}

                  {show('dateOfPublication') && values.publicationDateType && (
                    <DateInput
                      disabled={!allow('dateOfPublication')}
                      field={{
                        name: 'dateOfPublication',
                        value: values.dateOfPublication,
                      }}
                      form={formProps}
                      isDateRange={
                        values.publicationDateType?.split('-')[0] === 'pubr'
                      }
                      label={s('form.dateOfPublication')}
                      required={allow('dateOfPublication')}
                    />
                  )}
                </FormSection>
              )}

              {show('publicationHistorySection') && (
                <FormSection label="Publication history">
                  {show('dateCreated') && (
                    <DateInput
                      disabled={!allow('dateCreated')}
                      field={{
                        name: 'dateCreated',
                        value: values.dateCreated,
                      }}
                      form={formProps}
                      label={s('form.dateCreated')}
                    />
                  )}

                  {show('dateUpdated') && (
                    <DateInput
                      disabled={!allow('dateUpdated')}
                      field={{
                        name: 'dateUpdated',
                        value: values.dateUpdated,
                      }}
                      form={formProps}
                      label={s('form.dateUpdated')}
                    />
                  )}
                </FormSection>
              )}

              {show('customMetadataSection') && (
                <FormSection label="NCBI Custom metadata">
                  {show('bookSourceType') && (
                    <Select
                      disabled={!allow('bookSourceType')}
                      field={{
                        name: 'bookSourceType',
                        value: values.bookSourceType,
                      }}
                      form={formProps}
                      label={s('form.bookSourceType')}
                      options={sourceTypeOptions}
                      required
                    />
                  )}

                  {show('sourceType') && (
                    <TextField
                      disabled={!allow('sourceType')}
                      field={{
                        name: 'sourceType',
                        value: values.sourceType,
                      }}
                      form={formProps}
                      label={s('form.sourceType')}
                    />
                  )}

                  {show('wholeBookSourceType') && (
                    <Select
                      disabled={!allow('wholeBookSourceType')}
                      field={{
                        name: 'wholeBookSourceType',
                        value: values.wholeBookSourceType,
                      }}
                      form={formProps}
                      label={s('form.wholeBookSourceType')}
                      options={sourceTypeOptions}
                      required={allow('wholeBookSourceType')}
                    />
                  )}

                  {show('chapterProcessedSourceType') && (
                    <Select
                      disabled={!allow('chapterProcessedSourceType')}
                      field={{
                        name: 'chapterProcessedSourceType',
                        value: values.chapterProcessedSourceType,
                      }}
                      form={formProps}
                      label={s('form.chapterProcessedSourceType')}
                      options={sourceTypeOptions}
                      required={allow('chapterProcessedSourceType')}
                    />
                  )}
                </FormSection>
              )}

              {show('contributorsSection') && (
                <FormSection label="Contributors">
                  {show('seriesEditors') && (
                    <ContributorsComponent
                      disabled={!allow('seriesEditors')}
                      name="seriesEditors"
                      onChange={val =>
                        handleClickContributors('seriesEditors', val)
                      }
                      value={values.seriesEditors}
                      variant="seriesEditors"
                    />
                  )}

                  {show('collaborativeAuthors') && (
                    <ContributorsComponent
                      disabled={!allow('collaborativeAuthors')}
                      name="collaborativeAuthors"
                      onChange={val =>
                        handleClickContributors('collaborativeAuthors', val)
                      }
                      value={values.collaborativeAuthors}
                      variant="collaborativeAuthors"
                    />
                  )}

                  {show('editors') && (
                    <ContributorsComponent
                      disabled={!allow('editors')}
                      name="editors"
                      onChange={val => handleClickContributors('editors', val)}
                      value={values.editors}
                      variant="editors"
                    />
                  )}

                  {show('authors') && (
                    <ContributorsComponent
                      disabled={!allow('authors')}
                      name="authors"
                      onChange={val => handleClickContributors('authors', val)}
                      value={values.authors}
                      variant="authors"
                    />
                  )}
                </FormSection>
              )}

              {show('permissionsSection') && (
                <FormSection label="Permissions">
                  {applyPermissionsFromParent && appliedTag}

                  {show('copyrightStatement') && (
                    <Editor
                      disabled={!allow('copyrightStatement')}
                      editorType="statement"
                      field={{
                        name: 'copyrightStatement',
                        value: values.copyrightStatement,
                      }}
                      form={formProps}
                      label={s('form.copyrightStatement')}
                      name="copyrightStatement"
                    />
                  )}

                  {show('openAccessLicense') && (
                    <Toggle
                      disabled={!allow('openAccessLicense')}
                      field={{
                        name: 'openAccessLicense',
                        value: values.openAccessLicense,
                      }}
                      form={formProps}
                      label={s('form.openAccessLicense')}
                      locked
                      lockPosition="left"
                      onClick={handleOpenAccessChange}
                    />
                  )}

                  {show('licenseType') && (
                    <Select
                      disabled={!allow('licenseType')}
                      field={{
                        name: 'licenseType',
                        value: values.licenseType,
                      }}
                      form={formProps}
                      label={s('form.licenseType')}
                      options={transformedLicenseTypeOptions}
                      required={values.openAccessLicense}
                    />
                  )}

                  {show('licenseStatement') && (
                    <Editor
                      disabled={!allow('licenseStatement')}
                      editorType="licenseStatement"
                      field={{
                        name: 'licenseStatement',
                        value: values.licenseStatement,
                        required: values.openAccessLicense,
                      }}
                      form={formProps}
                      label={s('form.licenseStatement')}
                      name="licenseStatement"
                      required={values.openAccessLicense}
                    />
                  )}

                  {show('applyPermissions') && (
                    <Toggle
                      disabled={!allow('applyPermissions')}
                      field={{
                        name: 'applyPermissions',
                        value: values.applyPermissions,
                      }}
                      form={formProps}
                      label={s('form.applyToPDFBooksCollection')}
                      locked
                      lockPosition="left"
                    />
                  )}
                </FormSection>
              )}

              {show('notes') && (
                <FormSection label="notes">
                  {errors.notes && <Error>{errors.notes}</Error>}

                  <FieldArray
                    component={NoteEnhanced}
                    form={formProps}
                    name="notes"
                    readOnly={!allow('notes')}
                  />

                  <Button
                    disabled={readOnly}
                    icon="plus"
                    onClick={handleAddNote}
                    status="primary"
                  >
                    {values.notes?.length === 0
                      ? s('form.addNote')
                      : s('form.addAnotherNote')}
                  </Button>
                </FormSection>
              )}

              {show('funding') && (
                <FormSection label="funding">
                  <Granthub
                    awards={values.funding}
                    disabled={isSaving}
                    name="funding"
                    onSearch={searchGranthub}
                    showApply={showGranthubApply}
                    variant={variant}
                  />
                </FormSection>
              )}

              {showSubmitButton && (
                <ButtonWrapper>
                  <Button
                    disabled={isSaving}
                    loading={isSaving}
                    status="primary"
                    type="submit"
                  >
                    {submitButtonLabel}
                  </Button>
                </ButtonWrapper>
              )}
            </Form>
          )
        }}
      </Formik>
    </Wrapper>
  )
}

CollectionMetadataForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  searchGranthub: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['book', 'collection']).isRequired,

  applyCoverFromParent: PropTypes.bool,
  applyPermissionsFromParent: PropTypes.bool,
  applyPublisherFromParent: PropTypes.bool,
  conversionWorkflow: PropTypes.oneOf(['word', 'xml', 'pdf']),
  inCollection: PropTypes.bool,
  /* eslint-disable-next-line react/forbid-prop-types */
  initialFormValues: PropTypes.object,
  isBookSeriesCollection: PropTypes.bool,
  isFundedCollection: PropTypes.bool,
  isSaving: PropTypes.bool,
  showSubmitButton: PropTypes.bool,
  submissionType: PropTypes.oneOf(['chapterProcessed', 'wholeBook']),
  submitButtonLabel: PropTypes.string,
  readonly: PropTypes.bool,
}

CollectionMetadataForm.defaultProps = {
  applyCoverFromParent: false,
  applyPermissionsFromParent: false,
  applyPublisherFromParent: false,
  conversionWorkflow: null,
  inCollection: false,
  initialFormValues: {},
  isBookSeriesCollection: false,
  isFundedCollection: false,
  isSaving: false,
  showSubmitButton: false,
  submissionType: null,
  submitButtonLabel: 'Submit',
  readonly: false,
}

export default CollectionMetadataForm
