/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useEffect, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import { useLazyQuery } from '@apollo/react-hooks'
import query from '../../Admin/graphql'
import {
  InputWrapper,
  Line,
  TextFieldComponent,
  SelectComponent,
  CheckBoxComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
} from '../../../components'
import OrganisationInput from './OrganisationInput'
import ConstantsContext from '../../../../app/constantsContext'

const menuoptions = [{ value: 'Word', label: 'Word to  XML' }]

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
  setValidationAction,
  submitForm,
  handleSubmit,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  setFieldValue,
  formikFormRef,
  ...props
}) => {
  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()
      if (isEmpty(isValid)) {
        return values
      }
      return false
    },
  }))

  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)

  useEffect(() => {
    getOrganisations({
      variables: {
        input: {
          skip: 0,
          take: 10,
        },
      },
    })
  }, [])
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

  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <br />
            <Field
              component={TextFieldComponent}
              label={`${s('book.title')}*`}
              name="title"
            />
            <br />
            <Field
              component={OrganisationInput}
              getOrganisations={getOrganisations}
              name="organisationId"
              options={
                data &&
                data.getOrganisations &&
                data.getOrganisations.results.map(({ id, name }) => ({
                  value: id,
                  label: name,
                }))
              }
            />
            <ErrorMessage component={ErrorText} name="organisationId" />
          </Column>
          <Column grow={0}>
            <br />
            <strong>{s('book.publishingSettings')}*</strong>
            <Line />
            <InputWrapper>
              <label htmlFor="workflow">{s('book.conversionWorkflow')} *</label>
              <Field
                component={SelectComponent}
                name="workflow"
                onChange={selected => {
                  if (selected.value === 'Word') {
                    setFieldValue('settings.chapterIndependently', true)
                  }
                }}
                options={menuoptions}
                placeholder="Select conversion workflow "
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="workflow" />
            <InputWrapper>
              <label htmlFor="publishChaptersIndependently">
                {s('book.publishChaptersIndependently')}
              </label>
              <Field
                checked
                component={ToggleComponent}
                disabled={values.workflow === 'Word'}
                name="settings.chapterIndependently"
                value={values.settings.chapterIndependently}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="supportMultiplePublishedVersions">
                {s('book.supportMultiplePublishedVersions')}
              </label>
              <Field
                checked
                component={ToggleComponent}
                name="settings.multiplePublishedVersions"
              />
            </InputWrapper>
            <InputWrapper>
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
            </InputWrapper>
            <>
              <InputWrapper>
                <label />
                <Field
                  component={CheckBoxComponent}
                  disabled={!values.settings.publishPdfDownload}
                  label={s('book.eachChapter')}
                  name="settings.eachChapter"
                  value={!values.settings.eachChapter}
                />
              </InputWrapper>
              <InputWrapper>
                <label />
                <Field
                  component={CheckBoxComponent}
                  disabled={!values.settings.publishPdfDownload}
                  label={s('book.completeBook')}
                  name="settings.completeBook"
                  value={!values.settings.completeBook}
                />
              </InputWrapper>
              <InputWrapper>
                {values.settings.publishPdfDownload && !hasSelectedOne ? (
                  <>
                    <label />
                    <ErrorText>{errors.publishPdfDownload}</ErrorText>{' '}
                  </>
                ) : null}
              </InputWrapper>
            </>
            <InputWrapper>
              <label htmlFor="approvalPreview">
                {s('book.requireApprovalPreview')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.requireApprovalPreview"
              />
            </InputWrapper>
            <ErrorMessage
              component={ErrorText}
              name="settings.requireApprovalPreview"
            />
            <InputWrapper>
              <label htmlFor="settings.citationType">
                {s('book.citationType.name')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.citationType"
                options={citationTypeOptions}
              />
            </InputWrapper>
            <br />
            <strong>{s('book.dateFormats')}</strong>
            <Line />
            <InputWrapper>
              <label htmlFor="publicationDate">
                {s('book.formatPublicationDate')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.formatPublicationDate"
                options={publicationDateOptions}
              />
            </InputWrapper>
            <ErrorMessage
              component={ErrorText}
              name="settings.formatPublicationDate"
            />
            <InputWrapper>
              <label htmlFor="chapterDate">{s('book.formatChapterDate')}</label>
              <Field
                component={SelectComponent}
                name="settings.formatChapterDate"
                options={chapterDateOptions}
              />
            </InputWrapper>
            <ErrorMessage
              component={ErrorText}
              name="settings.formatChapterDate"
            />
          </Column>
        </ColumnWraper>
        <br />
        <strong>{s('book.tableOfContents')}</strong>
        <Line />
        <ColumnWraper>
          <Column flexBasis="40%" grow={0}>
            <InputWrapper>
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
            </InputWrapper>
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
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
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
          <Column grow={0}>
            <div>
              <strong>{s('book.displayChapterMetadata')}</strong>
            </div>
            <InputWrapper>
              <label htmlFor="settings.toc.author">{s('book.authors')}</label>
              <Field component={ToggleComponent} name="settings.toc.author" />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_created">
                {s('book.orderChapters.dateCreated')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.date_created"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_updated">
                {s('book.orderChapters.dateUpdated')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.date_updated"
              />
            </InputWrapper>
          </Column>
          <Column grow={0}>
            <br />
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <Field component={ToggleComponent} name="settings.toc.subtitle" />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.alt_title">
                {s('book.altTitle')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.alt_title"
              />
            </InputWrapper>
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
  mapPropsToValues: ({ values }) => ({
    title: (values || {}).name || '',
    organisationId: (values || {}).email || '',
    workflow: (values || {}).workflow || '',
    settings: {
      citationType: 0,
      chapterIndependently: (values || {}).chapterIndependently || false,
      multiplePublishedVersions:
        (values || {}).multiplePublishedVersions || false,
      publishPdfDownload: (values || {}).publishPdfDownload || false,
      completeBook: (values || {}).completeBook || false,
      eachChapter: (values || {}).eachChapter || false,
      requireApprovalPreview: (values || {}).requireApprovalPreview || false,
      formatPublicationDate: publicationDateOptions[3].value,
      formatChapterDate: chapterDateOptions[1].value,
      group_chapters_in_parts: false,
      add_body_to_parts: false,
      toc: {
        order_chapters_by: 'number',
        display_headings: 'chapterTitle',
      },
    },
  }),

  validate: values => {
    const errors = {}
    !values.title ? (errors.title = 'Title is required') : null
    !values.workflow
      ? (errors.workflow = 'Conversion  workflow  is required')
      : null
    !values.organisationId
      ? (errors.organisationId = 'Organization is required')
      : null

    const { publishPdfDownload, eachChapter, completeBook } = values.settings
    const hasSelectedOne = eachChapter || completeBook

    publishPdfDownload && !hasSelectedOne
      ? (errors.publishPdfDownload = 'You must select at least one option')
      : null

    return errors
  },
})(Basic)

export default FormBook
