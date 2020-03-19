/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Menu as UiMenu } from '@pubsweet/ui'
import styled from 'styled-components'

const Wraper = styled.div`
  display: flex;
  padding: 10px;
`
const Column = styled.div`
  width: 50%;
  display: inline-block;
`
const Menu = styled(UiMenu)`
  margin-top: 25px;
`

const UiField = styled(Field)`
  width: 90%;
  margin-bottom: 15px;
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const MenuComponent = ({ field, form: { setFieldValue }, ...props }) => (
  <Menu
    {...field}
    {...props}
    value={props.value}
    onChange={value => {
      setFieldValue('agreement', value !== 'pending')
    }}
  />
)

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  handleChange,
  values,
  errors,
  editForm,
  editMode,
}) => {
  useEffect(() => {
    setValidationAction(submitForm)
  })

  const options = [
    { label: 'Signed', value: true },
    { label: 'Pending', value: false },
  ]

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
              component={MenuComponent}
              options={options}
              disabled={editMode}
            />
          </Column>
        </Wraper>
      </Form>
    </div>
  )
}

const FormOrganisation = withFormik({
  handleSubmit: (values, { setSubmitting, props: { submitFn } }) => {
    submitFn(values)
    setSubmitting(false)
  },
  mapPropsToValues: props => {
    let values = {}
    if (props.values) {
      // eslint-disable-next-line prefer-destructuring
      values = props.values
    } else {
      values = {}
    }

    return {
      agreement: values.agreement || false,
      email: values.email || '',
      name: values.name || '',
    }
  },
  validate: values => {
    const errors = {}

    !values.name ? (errors.name = 'Name is Required') : null

    !values.email ? (errors.email = 'Email is Required') : null
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    return errors
  },
  validateOnChange: true,
})(Basic)

export default FormOrganisation
