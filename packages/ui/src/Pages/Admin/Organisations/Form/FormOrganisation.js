/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField } from '@pubsweet/ui'
import styled from 'styled-components'
import { Toggle } from '../../../../components'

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
const ToggleComponent = ({
  field,
  form: { setFieldValue, ...rest },
  ...props
}) => (
  <Toggle
    label="Pending"
    labelChecked="Signed"
    field={field}
    dataTestId="agreement-toggle"
    onClick={value => {
      setFieldValue('agreement', value)
    }}
    {...props}
  />
)

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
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

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            <label htmlFor="name">Organization Name *</label>

            <UiField
              name="name"
              component={TextFieldComponent}
              readonly={editMode}
            />
            {errors.name && <ErrorMessage name="name" component={ErrorText} />}

            {!editForm && (
              <>
                <label htmlFor="email">Organization Email *</label>
                <UiField
                  name="email"
                  component={TextFieldComponent}
                  readonly={editMode}
                />
                {errors.email && (
                  <ErrorMessage name="email" component={ErrorText} />
                )}
              </>
            )}
          </Column>

          <Column>
            {editForm && (
              <>
                <label htmlFor="email">Organization Email *</label>
                <UiField
                  name="email"
                  component={TextFieldComponent}
                  readonly={editMode}
                />
                {errors.email && (
                  <ErrorMessage name="email" component={ErrorText} />
                )}
              </>
            )}
          </Column>

          <Column>
            <label htmlFor="agreement">Agreement </label>
            <UiField
              name="agreement"
              disabled={editMode}
              component={ToggleComponent}
              value={values.agreement}
            />
          </Column>
        </Wraper>
      </Form>
    </div>
  )
}

const FormOrganisation = withFormik({
  enableReinitialize: true,
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  isInitialValid: false,
  mapPropsToTouched: ({ values }) => ({
    agreement: false,
    email: '',
    name: '',
  }),
  mapPropsToValues: ({ values }) => ({
    agreement: (values || {}).agreement || false,
    email: (values || {}).email || null,
    name: (values || {}).name || null,
  }),

  validate: values => {
    const errors = {}

    !values.name ? (errors.name = 'Name is required') : null
    !values.email ? (errors.email = 'Email is required') : null

    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    return errors
  },

  validateOnChange: true,
})(Basic)

export default FormOrganisation
