/* eslint-disable react/prop-types */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form } from 'formik'
import moment from 'moment'

import 'react-datepicker/dist/react-datepicker.css'
import { isEmpty } from 'lodash'
import { Tabs } from '@pubsweet/ui'
import { BookComponentMetadata, BookComponentFiles } from '..'

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  setFieldValue,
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
  const sections = [
    {
      content: (
        <BookComponentFiles
          errors={errors}
          handleSubmit={handleSubmit}
          setFieldValue={setFieldValue}
          setValidationAction={setValidationAction}
          submitForm={submitForm}
          validateForm={validateForm}
          values={values}
        />
      ),
      key: 'Files',
    },
    {
      content: (
        <BookComponentMetadata
          errors={errors}
          handleSubmit={handleSubmit}
          setFieldValue={setFieldValue}
          setValidationAction={setValidationAction}
          submitForm={submitForm}
          validateForm={validateForm}
          values={values}
        />
      ),
      key: 'Metadata',
    },
  ]
  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Tabs activeKey="Metadata" sections={sections} />
      </Form>
    </div>
  )
}

const FormBookComponentMetadata = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    abstract: values.abstract || '',
    title: values.title || '',
    metadata: {
      date_created: moment(values.metadata.date_created).isValid()
        ? moment(values.metadata.date_created).format('YYYY-MM-DD')
        : moment(values.metadata.date_created),

      date_updated: moment(values.metadata.date_updated).isValid()
        ? moment(values.metadata.date_updated).format('YYYY-MM-DD')
        : moment(values.metadata.date_updated),
      sub_title: values.metadata.sub_title || '',
      alt_title: values.metadata.alt_title || '',
      book_component_id: values.metadata.book_component_id || '',
      author: values.metadata.author || [],
      language: values.metadata.language || 'English',
    },
  }),

  validate: values => {
    const errors = {}

    !values.title ? (errors.title = 'Title is required') : null

    return errors
  },
})(Basic)

export default FormBookComponentMetadata
