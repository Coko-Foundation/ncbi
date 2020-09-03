/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle, useEffect, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Checkbox, Select } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import { useLazyQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
import { Toggle } from '../../../components'
import query from '../../Admin/graphql'
import { OrganisationInput } from './'
import ConstantsContext from '../../../../../client/app/constantsContext'

const Wraper = styled.div`
  display: flex;
  padding: 10px;
`

const Column = styled.div`
  width: 50%;
  display: inline-block;
  padding-right: 10px;
`

const UiField = styled(Field)`
  width: 90%;
  margin-bottom: 15px;
`
const Children = styled.div`
  margin-left: 70px;
`
const InputWrapper = styled.div`
  display: ${props => (props.hidden ? 'none' : 'flex')};
  align-items: flex-start;
  margin-bottom: calc(${th('gridUnit')} / 2);
  label {
    padding: 10px;
    color: ${th('colorText')};
    width: 40%;
  }
  > div {
    width: 60%;
  }
`

const Line = styled.div`
  height: 1px;
  border-bottom: 1px solid ${lighten('colorBorder', 0.1)};
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)
const menuoptions = [{ value: 'Word', label: 'Word to  XML' }]

const MenuComponent = ({ field, form: { setFieldValue }, team, ...props }) => (
  <Select
    menuPortalTarget={document.body}
    onChange={selected => {
      if (selected) {
        if (selected.value === 'Word') {
          setFieldValue('settings.chapterIndependently', true)
        }
        setFieldValue(field.name, selected.value)
      } else {
        setFieldValue(field.name, null)
      }
    }}
    className={props.className || 'select-test'}
    options={props.options}
    value={props.options.filter(option => option.value === field.value)}
  />
)

const ToggleComponent = ({ field, form: { setFieldValue }, ...props }) => (
  <Toggle
    label={props.label}
    field={field}
    value={field.value}
    onClick={value => {
      setFieldValue(field.name, value)
    }}
    name={field.name}
    {...props}
  />
)

const TogglePublish = ({ field, form: { setFieldValue }, ...props }) => (
  <Toggle
    label={props.label}
    field={field}
    onClick={value => {
      if (!value) {
        setFieldValue(`settings.eachChapter`, false)
        setFieldValue(`settings.completeBook`, false)
      }
      setFieldValue(field.name, value)
    }}
    {...props}
  />
)

const ToggleField = ({
  field,
  form: { setFieldValue, values },
  team,
  onClick,
  ...props
}) => (
    <>
      <Toggle
        onClick={
          onClick ||
          (value => {
            setFieldValue(field.name, value)
          })
        }
        value={field.value}
        {...field}
        disabled={props.disabled}
        locked={props.locked}
        title={props.locked ? 'Only System Admins can change this setting' : ''}
      />
    </>
  )

const CheckboxComponent = ({ field, form: { setFieldValue }, ...props }) => (
  <Checkbox
    name={field.name}
    label={props.label}
    checked={field.value}
    onChange={value => {
      if (!props.disabled) {
        setFieldValue(field.name, !field.value)
      }
    }}
  />
)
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
  ...props
}) => {
  useImperativeHandle(props.formikFormRef, () => ({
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
        <Wraper>
          <Column>
            <br />
            <label htmlFor="title">{s('book.title')} *</label>
            <UiField name="title" component={TextFieldComponent} />
            <ErrorMessage name="title" component={ErrorText} />
            <br />
            <UiField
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
            <ErrorMessage name="organisationId" component={ErrorText} />
            <label htmlFor="workflow">Conversion workflow *</label>
            <UiField
              name="workflow"
              component={MenuComponent}
              options={menuoptions}
              readonly={editMode}
              className="test-conversion-workflow"
              placeholder="Select conversion workflow "
            />

            <ErrorMessage name="workflow" component={ErrorText} />
          </Column>
          <Column>
            <br />
            <strong>{s('book.publishingSettings')}*</strong>
            <Line />
            <InputWrapper>
              <label htmlFor="workflow">{s('book.conversionWorkflow')} *</label>
              <UiField
                name="workflow"
                component={MenuComponent}
                options={menuoptions}
                placeholder="Select conversion workflow "
              />
            </InputWrapper>
            <ErrorMessage name="workflow" component={ErrorText} />
            <InputWrapper>
              <label>{s('book.publishChaptersIndependently')}</label>
              <UiField
                name="settings.chapterIndependently"
                component={ToggleComponent}
                disabled={values.workflow === 'Word'}
                checked
              />
            </InputWrapper>
            <InputWrapper>
              <label>{s('book.supportMultiplePublishedVersions')}</label>
              <UiField
                name="settings.multiplePublishedVersions"
                component={ToggleComponent}
                checked
              />
            </InputWrapper>
            <InputWrapper>
              <label> {s('book.displayPDF')}</label>
              <UiField
                name="settings.publishPdfDownload"
                component={TogglePublish}
              />
            </InputWrapper>
            <>
              <InputWrapper>
                <label></label>
                <UiField
                  name="settings.eachChapter"
                  label={s('book.eachChapter')}
                  component={CheckboxComponent}
                  disabled={!values.settings.publishPdfDownload}
                />
              </InputWrapper>
              <InputWrapper>
                <label></label>
                <UiField
                  name="settings.completeBook"
                  label={s('book.completeBook')}
                  component={CheckboxComponent}
                  disabled={!values.settings.publishPdfDownload}
                />
              </InputWrapper>
              <InputWrapper>
                {values.settings.publishPdfDownload && !hasSelectedOne ? (
                  <>
                    <label></label>
                    <ErrorText>{errors.publishPdfDownload}</ErrorText>{' '}
                  </>
                ) : null}
              </InputWrapper>
            </>
            <InputWrapper>
              <label>{s('book.requireApprovalPreview')}</label>
              <UiField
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
              <UiField
                component={MenuComponent}
                name="settings.citationType"
                options={citationTypeOptions}
              />
            </InputWrapper>
            <br />
            <strong>{s('book.dateFormats')}</strong>
            <Line />
            <InputWrapper>
              <label>{s('book.formatPublicationDate')}</label>
              <UiField
                name="settings.formatPublicationDate"
                component={MenuComponent}
                options={publicationDateOptions}
              />
            </InputWrapper>
            <ErrorMessage
              name="settings.formatPublicationDate"
              component={ErrorText}
            />
            <InputWrapper>
              <label>{s('book.formatChapterDate')}</label>
              <UiField
                name="settings.formatChapterDate"
                component={MenuComponent}
                options={chapterDateOptions}
              />
            </InputWrapper>
            <ErrorMessage
              name="settings.formatChapterDate"
              component={ErrorText}
            />
          </Column>
        </Wraper>
        <br />
        <strong>{s('book.tableOfContents')}</strong>
        <Line />
        <Wraper>
          <Column>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                {s('book.groupChaptersIntoParts')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.group_chapters_in_parts"
              />
            </InputWrapper>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.order_parts_by">
                {s('book.orderPartsBy')}
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_parts_by"
                options={[
                  {
                    label: s('book.orderChapters.az'),
                    value: 'a-z',
                    selected: true,
                  },
                ]}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy')}
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
                value="number"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.display_headings">
                {s('book.displayHeadings.name')}
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.display_headings"
                options={displayheadingsOptions}
              />
            </InputWrapper>
          </Column>
          <Column>
            <div>
              <strong>{s('book.displayChapterMetadata')}</strong>
            </div>
            <InputWrapper>
              <label htmlFor="settings.toc.author">{s('book.authors')}</label>
              <UiField component={ToggleField} name="settings.toc.author" />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_created">
                {s('book.orderChapters.dateCreated')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_created"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_updated">
                {s('book.orderChapters.dateUpdated')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_updated"
              />
            </InputWrapper>
          </Column>
          <Column>
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <UiField component={ToggleField} name="settings.toc.subtitle" />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.alt_title">
                {s('book.altTitle')}
              </label>
              <UiField component={ToggleField} name="settings.toc.alt_title" />
            </InputWrapper>
          </Column>
        </Wraper>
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
      formatChapterDate: chapterDateOptions[0].value,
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
