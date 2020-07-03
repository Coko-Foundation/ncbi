/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle, useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Checkbox } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import { useLazyQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
import Select from 'react-select'
import { Toggle } from '../../../components'
import query from '../../Admin/graphql'
import { OrganisationInput } from './'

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

// const MenuComponent = ({ field, form: { setFieldValue }, ...props }) => (
//   <Select
//     className="test-conversion-workflow"
//     options={menuoptions}
//     onChange={item => {
//       if (item.value === 'Word') {
//         setFieldValue('settings.chapterIndependently', true)
//       }
//       setFieldValue(field.name, item.value)
//     }}
//     placeholder={props.placeholder}
//   />
// )

const MenuComponent = ({ field, form: { setFieldValue }, team, ...props }) => (
  <Select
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

  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            <label htmlFor="title">Title *</label>
            <UiField
              name="title"
              component={TextFieldComponent}
              readonly={editMode}
            />
            <ErrorMessage name="title" component={ErrorText} />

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
              placeholder="Select conversion workflow "
            />

            <ErrorMessage name="workflow" component={ErrorText} />
          </Column>
          <Column>
            <br />
            <label htmlFor="format">Publishing settings *</label>
            <Line />

            <UiField
              name="settings.chapterIndependently"
              label="Publish chapters independently"
              component={ToggleComponent}
              disabled={values.workflow === 'Word'}
              checked
            />

            <UiField
              name="settings.multiplePublishedVersions"
              label="Support multiple published versions"
              component={ToggleComponent}
              readonly={editMode}
              checked
            />

            <UiField
              name="settings.publishPdfDownload"
              label="Display PDF for download"
              component={TogglePublish}
              readonly={editMode}
            />

            <Children>
              <UiField
                name="settings.eachChapter"
                label="Each chapter"
                component={CheckboxComponent}
                readonly={editMode}
                disabled={!values.settings.publishPdfDownload}
              />

              <UiField
                name="settings.completeBook"
                label="Complete book"
                component={CheckboxComponent}
                readonly={editMode}
                disabled={!values.settings.publishPdfDownload}
              />
              {values.settings.publishPdfDownload && !hasSelectedOne ? (
                <ErrorText>{errors.publishPdfDownload}</ErrorText>
              ) : null}
            </Children>
            <>
              <UiField
                component={ToggleComponent}
                name="settings.requireApprovalPreview"
                label="Require approval of preview before publishing"
                readonly={editMode}
              />
            </>
            <ErrorMessage
              component={ErrorText}
              name="settings.requireApprovalPreview"
            />
          </Column>
        </Wraper>
        <br />
        <strong>Table of Contents</strong>
        <Line />
        <Wraper>
          <Column>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                Group chapters into parts
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.group_chapters_in_parts"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.order_parts_by">
                Order parts by
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_parts_by"
                options={[{ label: 'A-Z', value: 'a-z', selected: true }]}
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                Order chapters by
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_chapters_by"
                options={[
                  { label: 'Manual order', value: 'manual', selected: true },
                ]}
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.display_headings">
                Display headings
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.display_headings"
                options={[
                  { label: 'Chapter title only', value: 'chapterTitle' },
                  // {
                  //   label: 'Chapter title and main section headings',
                  //   value: 'chapterTitleMainSections',
                  // },
                ]}
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <div>
              <strong>Display chapter metadata</strong>
            </div>
            <InputWrapper>
              <label htmlFor="settings.toc.author">Author(s)</label>
              <UiField
                component={ToggleField}
                name="settings.toc.author"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_created">Date created</label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_created"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_updated">Date updated</label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_updated"
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">Subtitle</label>
              <UiField
                component={ToggleField}
                name="settings.toc.subtitle"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.alt_title">Alternative title</label>
              <UiField
                component={ToggleField}
                name="settings.toc.alt_title"
                readonly={editMode}
              />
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
      chapterIndependently: (values || {}).chapterIndependently || false,
      multiplePublishedVersions:
        (values || {}).multiplePublishedVersions || false,
      publishPdfDownload: (values || {}).publishPdfDownload || false,
      completeBook: (values || {}).completeBook || false,
      eachChapter: (values || {}).eachChapter || false,
      requireApprovalPreview: (values || {}).requireApprovalPreview || false,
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
