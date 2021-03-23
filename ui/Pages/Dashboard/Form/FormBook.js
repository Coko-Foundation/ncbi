/* eslint-disable camelcase */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { useQuery } from '@apollo/client'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'

import styled from 'styled-components'
import {
  DateFields,
  InputWrapper,
  TextFieldComponent,
  SelectComponent,
  CheckBoxComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

import query from '../graphql'

const InputWrapperSpace = styled(InputWrapper)`
  justify-content: space-between;

  div {
    display: flex;
    justify-content: end;
  }
`

const ToggleInputWrapper = styled(InputWrapper)`
  align-items: center;

  label {
    flex-basis: 100%;
  }
`

const publicationDateOptions = [
  { label: 'Year (YYYY)', value: 'YYYY' },
  { label: 'Year range (YYYY-YYYY)', value: 'YYYY-YYYY' },
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]

const chapterDateOptions = [
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  editMode,
  values,
  validateForm,
  setFieldValue,
  formikFormRef,
}) => {
  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()
      const remainingValues = []

      Object.keys(isValid).forEach((key, val) => {
        if (key !== 'metadata' && key !== 'settings') {
          remainingValues.push(key)
        }
      })

      const { metadata, settings } = { ...isValid }

      if (isEmpty(metadata) && isEmpty(settings) && isEmpty(remainingValues)) {
        // eslint-disable-next-line no-param-reassign
        values.collections = values.collections
          ? [values.collections]
          : values.collections

        return values
      }

      return false
    },
  }))

  const { s } = useContext(ConstantsContext)

  const citationTypeOptions = [
    { label: s('book.citationType.harvard'), value: 0 },
    { label: s('book.citationType.numberedSquare'), value: 1 },
    { label: s('book.citationType.numberedParentheses'), value: 2 },
    { label: s('book.citationType.harvardNumberedSquare'), value: 3 },
    { label: s('book.citationType.harvardNumberedParentheses'), value: 4 },
  ]

  const orderChapterOptions = [
    {
      label: s('book.orderChapters.manualOrder'),
      value: 'manual',
      selected: true,
    },
    { label: s('book.orderChapters.az'), value: 'alphabetical' },
    {
      label: s('book.orderChapters.chapterNumber'),
      value: 'number',
    },
    {
      label: s('book.orderChapters.dateCreated'),
      value: 'created',
    },
    {
      label: s('book.orderChapters.dateUpdated'),
      value: 'updated',
    },
  ]

  const displayheadingsOptions = [
    {
      label: s('book.displayHeadings.chapterTitle'),
      value: 'chapterTitle',
    },
    {
      label: s('book.displayHeadings.chapterTitleMainSectionHeadings'),
      value: 'chapterTitleMainSections',
    },
  ]

  const { data } = useQuery(query.GET_COLLECTIONS, {
    fetchPolicy: 'no-cache',
    variables: {
      input: {
        skip: 0,
        take: -1,
        search: {
          criteria: [
            {
              field: 'organisation_id',
              operator: { eq: values.organisationId },
            },
          ],
        },
      },
    },
  })

  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook
  const dateformat = values.settings.formatPublicationDate || 'YYYY'

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <strong>Title Information *</strong>
        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label={`${s('book.title')}`}
              name="title"
            />
            <Field
              component={SelectComponent}
              label={s('book.formatPublicationDate')}
              name="settings.formatPublicationDate"
              options={publicationDateOptions}
            />
            <Field
              component={DateFields}
              format={dateformat}
              label="Book publication date"
              name="metadata.pub_date"
              separator="/"
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_date" />
          </Column>
          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label="Publisher name"
              name="metadata.pub_name"
              readonly={editMode}
            />
            <Field
              component={SelectComponent}
              label={s('book.formatChapterDate')}
              name="settings.formatChapterDate"
              options={chapterDateOptions}
            />
            <Field
              component={TextFieldComponent}
              label="Publisher location"
              name="metadata.pub_loc"
              readonly={editMode}
            />
          </Column>
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
            <strong>{s('book.publishingSettings')}*</strong>
            <ToggleInputWrapper>
              <label htmlFor="supportMultiplePublishedVersions">
                {s('book.supportMultiplePublishedVersions')}
              </label>
              <Field
                checked
                component={ToggleComponent}
                name="settings.multiplePublishedVersions"
              />
            </ToggleInputWrapper>
            <ToggleInputWrapper>
              <label htmlFor="approvalPreview">
                {s('book.requireApprovalPreview')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.requireApprovalPreview"
              />
            </ToggleInputWrapper>
            <InputWrapperSpace
              component={ErrorText}
              name="settings.requireApprovalPreview"
            />
            <InputWrapper>
              <label htmlFor="settings.citationType">
                {s('book.citationType.name')} *
              </label>
              <Field
                component={SelectComponent}
                name="settings.citationType"
                options={citationTypeOptions}
              />
            </InputWrapper>
          </Column>
          <Column grow={0}>
            <ToggleInputWrapper>
              <label htmlFor="displayPDF"> {s('book.displayPDF')}</label>
              <Field
                component={ToggleComponent}
                name="settings.publishPdfDownload"
                onClick={value => {
                  if (!value) {
                    setFieldValue(`settings.eachChapter`, false)
                    setFieldValue(`settings.completeBook`, false)
                  }
                }}
              />
            </ToggleInputWrapper>
            <InputWrapper>
              <Field
                checked={values.settings.eachChapter}
                component={CheckBoxComponent}
                disabled={!values.settings.publishPdfDownload}
                label={s('book.eachChapter')}
                name="settings.eachChapter"
                onClick={() => {
                  setFieldValue(
                    `settings.eachChapter`,
                    !values.settings.eachChapter,
                  )
                }}
              />
            </InputWrapper>
            <InputWrapper>
              <Field
                checked={values.settings.completeBook}
                component={CheckBoxComponent}
                disabled={!values.settings.publishPdfDownload}
                label={s('book.completeBook')}
                name="settings.completeBook"
                onClick={() => {
                  setFieldValue(
                    `settings.completeBook`,
                    !values.settings.completeBook,
                  )
                }}
              />
            </InputWrapper>

            {values.settings.publishPdfDownload && !hasSelectedOne ? (
              <>
                <ErrorText>{errors.publishPdfDownload}</ErrorText>{' '}
              </>
            ) : null}
          </Column>
        </ColumnWraper>
        <br />

        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={SelectComponent}
              label={s('book.addBookToCollection')}
              name="collections"
              options={(data?.getCollections?.results || []).map(
                collection => ({
                  value: collection.id,
                  label: collection.title?.replace(/<\/?[^>]+(>|$)/g, ''),
                }),
              )}
              placeholder="Select collection"
              strong
            />
          </Column>
          <Column grow={0} />
        </ColumnWraper>
        <br />
        <strong>{s('book.tableOfContents')}</strong>
        <ColumnWraper>
          <Column grow={0}>
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                {s('book.groupChaptersIntoParts')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.group_chapters_in_parts"
                onClick={value => {
                  if (!value) {
                    setFieldValue('settings.add_body_to_parts', value)
                  }
                }}
              />
            </ToggleInputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
              />
            </InputWrapper>
          </Column>
          <Column grow={0}>
            <InputWrapper>
              <label htmlFor="settings.toc.add_body_to_parts">
                {s('book.addBodyContentToParts')}
              </label>
              <Field
                component={ToggleComponent}
                disabled={!values.settings.group_chapters_in_parts}
                name="settings.add_body_to_parts"
                value={values.settings.add_body_to_parts} // this is to ecpicitly set value if we change from another component
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.display_headings">
                {s('book.displayHeadings.name')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.toc.display_headings"
                options={displayheadingsOptions}
              />
            </InputWrapper>
          </Column>
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
            <div>
              <strong>{s('book.displayChapterMetadata')}</strong>
            </div>
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.author">{s('book.authors')}</label>
              <Field component={ToggleComponent} name="settings.toc.author" />
            </ToggleInputWrapper>
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.date_created">
                {s('book.orderChapters.dateCreated')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.date_created"
              />
            </ToggleInputWrapper>
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.date_updated">
                {s('book.orderChapters.dateUpdated')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.date_updated"
              />
            </ToggleInputWrapper>
          </Column>
          <Column grow={0}>
            <br />
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <Field component={ToggleComponent} name="settings.toc.subtitle" />
            </ToggleInputWrapper>
            <ToggleInputWrapper>
              <label htmlFor="settings.toc.alt_title">
                {s('book.altTitle')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.alt_title"
              />
            </ToggleInputWrapper>
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormBook = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values, organization }) => {
    return {
      title: (values || {}).name || '',
      organisationId: organization.id,
      collections: null,
      workflow: 'word',
      settings: {
        citationType: null,
        chapterIndependently: (values || {}).chapterIndependently || false,
        multiplePublishedVersions:
          (values || {}).multiplePublishedVersions || false,
        publishPdfDownload: (values || {}).publishPdfDownload || false,
        completeBook: (values || {}).completeBook || false,
        eachChapter: (values || {}).eachChapter || false,
        requireApprovalPreview: (values || {}).requireApprovalPreview || false,
        formatPublicationDate: null, //  publicationDateOptions[3].value,
        formatChapterDate: null, // chapterDateOptions[1].value,
        group_chapters_in_parts: false,
        add_body_to_parts: false,
        toc: {
          order_chapters_by: 'number',
          display_headings: 'chapterTitle',
        },
      },
      metadata: {
        pub_date: '',
        pub_name: '',
        pub_loc: '',
      },
    }
  },

  validate: values => {
    const errors = { metadata: {}, settings: {} }
    !values.title ? (errors.title = 'Title is required') : null

    !values.workflow
      ? (errors.workflow = 'Conversion  workflow  is required')
      : null

    !values.organisationId
      ? (errors.organisationId = 'Organization is required')
      : null

    const {
      publishPdfDownload,
      eachChapter,
      completeBook,
      formatPublicationDate,
      formatChapterDate,
      citationType,
    } = values.settings

    const { pub_date, pub_name, pub_loc } = values.metadata

    const hasSelectedOne = eachChapter || completeBook

    publishPdfDownload && !hasSelectedOne
      ? (errors.settings.publishPdfDownload =
          'You must select at least one option')
      : null

    !formatPublicationDate
      ? (errors.settings.formatPublicationDate =
          'Format publication date is required')
      : null

    !formatChapterDate
      ? (errors.settings.formatChapterDate = 'Format Chapter date is required')
      : null

    citationType < 0 || citationType === null
      ? (errors.settings.citationType = 'Citation style is required')
      : null

    !pub_date
      ? (errors.metadata.pub_date = 'Publication date is required')
      : null

    !pub_name
      ? (errors.metadata.pub_name = 'Publication name is required')
      : null

    !pub_loc
      ? (errors.metadata.pub_loc = 'Publication location is required')
      : null

    return errors
  },
})(Basic)

export default FormBook
