/* eslint-disable sort-keys */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle, useState, useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Menu, Checkbox } from '@pubsweet/ui'
import { useLazyQuery } from '@apollo/react-hooks'
import styled from 'styled-components'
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
`

const UiField = styled(Field)`
  width: 90%;
  margin-bottom: 15px;
`
const Children = styled.div`
  margin-left: 70px;
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const MenuComponent = ({
  field,
  form: { setFieldValue, setFieldTouched, ...rest },
  ...props
}) => (
  <span
    onBlur={() => {
      setFieldTouched(field.name, true)
    }}
  >
    <Menu
      options={props.options}
      onChange={value => {
        setFieldValue(field.name, value)
        setFieldTouched(field.name, true)
      }}
      onClick={() => {
        setFieldTouched(field.name, true)
      }}
      // {...field}
    />
  </span>
)

const ToggleComponent = ({
  field,
  form: { setFieldValue, setFieldTouched, ...rest },
  ...props
}) => (
  <Toggle
    label={props.label}
    field={field}
    onClick={value => {
      setFieldValue(`${field.name}`, value)
      setFieldTouched(`${field.name}`, true)
      props.setpublishPdfDownload ? props.setpublishPdfDownload(value) : null
    }}
    {...props}
  />
)

const TogglePublish = ({
  field,
  form: { setFieldValue, setFieldTouched, ...rest },
  ...props
}) => (
  <Toggle
    label={props.label}
    field={field}
    onClick={value => {
      setFieldValue(`${field.name}`, value)
      if (!value) {
        setFieldValue(`settings.eachChapter`, false)
        setFieldValue(`settings.completeBook`, false)
      }
      setFieldTouched(`${field.name}`, true)
      props.setpublishPdfDownload ? props.setpublishPdfDownload(value) : null
    }}
    {...props}
  />
)

const CheckboxComponent = ({
  field,
  form: { setFieldValue, setFieldTouched, values },
  ...props
}) => (
  <Checkbox
    name={field.name}
    label={props.label}
    checked={field.value}
    onBlur={() => setFieldTouched(field.name, true)}
    onChange={value => {
      if (!props.disabled) {
        setFieldTouched(field.name, true)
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
  isValid,
  validateForm,
  ...props
}) => {
  useImperativeHandle(props.formikFormRef, () => ({
    triggerSave: () => {
      if (isValid) {
        submitForm()
        return values
      }
      return false
    },
  }))

  const [getOrganisations, { data }] = useLazyQuery(query.GET_ORGANISATIONS)
  const [publishPdfDownload, setpublishPdfDownload] = useState(true)

  useEffect(() => {
    getOrganisations()
  }, [])

  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook

  const options = [{ value: 'Word', label: 'Word ->  XML' }]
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
          </Column>
          <Column>
            <label htmlFor="workflow">Convertion Workflow *</label>
            <UiField
              name="workflow"
              component={MenuComponent}
              options={options}
              readonly={editMode}
            />

            <ErrorMessage name="workflow" component={ErrorText} />

            <br />
            <label htmlFor="format">Publishing Settings *</label>

            <UiField
              name="settings.chapterIndependently"
              label="Publish chapters indipendently"
              component={ToggleComponent}
              readonly={editMode}
              checked
            />

            <UiField
              name="settings.multiplePublishedVersions"
              label="Support multiple published vestiones"
              component={ToggleComponent}
              readonly={editMode}
              checked
            />

            <UiField
              name="settings.publishPdfDownload"
              label="Display PDF for download"
              component={TogglePublish}
              readonly={editMode}
              setpublishPdfDownload={setpublishPdfDownload}
            />

            <Children>
              <UiField
                name="settings.eachChapter"
                label="Each Chapter"
                component={CheckboxComponent}
                readonly={editMode}
                disabled={!publishPdfDownload}
              />

              <UiField
                name="settings.completeBook"
                label="Complete Book"
                component={CheckboxComponent}
                readonly={editMode}
                disabled={!publishPdfDownload}
              />
              {values.settings.publishPdfDownload && !hasSelectedOne ? (
                <ErrorText>{errors.publishPdfDownload}</ErrorText>
              ) : null}
            </Children>
          </Column>
        </Wraper>
      </Form>
    </div>
  )
}

const FormBook = withFormik({
  enableReinitialize: true,
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  isInitialValid: false,
  mapPropsToTouched: ({ values }) => ({
    title: '',
    organisationId: '',
    workflow: '',
  }),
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
    },
  }),

  validate: values => {
    const errors = {}

    !values.title ? (errors.title = 'Title is required') : null
    !values.organisationId
      ? (errors.organisationId = 'Organisation is required')
      : null

    const { publishPdfDownload, eachChapter, completeBook } = values.settings
    const hasSelectedOne = eachChapter || completeBook

    publishPdfDownload && !hasSelectedOne
      ? (errors.publishPdfDownload = 'You must select at least one option')
      : null

    return errors
  },

  validateOnChange: true,
})(Basic)

export default FormBook
