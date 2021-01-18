/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field } from 'formik'
import { isEmpty } from 'lodash'
import { TextFieldComponent, Column, ColumnWraper } from '../../../components'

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
  showContent,
  ...props
}) => {
  // eslint-disable-next-line react/destructuring-assignment
  useImperativeHandle(props.formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      // eslint-disable-next-line no-unreachable
      const isValid = await validateForm()
      return isEmpty(isValid) ? values : false
    },
  }))

  return (
    <Form onSubmit={handleSubmit}>
      <ColumnWraper>
        <Column>
          <Field
            component={TextFieldComponent}
            label="Title of group"
            name="title"
          />
        </Column>{' '}
      </ColumnWraper>
    </Form>
  )
}

const GroupForm = withFormik({
  handleSubmit: ({ setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    title: values.title || '',
  }),
  validate: values => {
    const errors = {}
    // eslint-disable-next-line no-unused-expressions
    !values.title ? (errors.title = 'Title is required') : null
    return errors
  },
})(Basic)

export default GroupForm
