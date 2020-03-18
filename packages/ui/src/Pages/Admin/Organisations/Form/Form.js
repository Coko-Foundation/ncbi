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
  margin-bottom: 30px;
`
const options = [
  { label: 'Signed', value: 'signed' },
  { label: 'Pending', value: 'pending' },
]

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const MenuComponent = ({ field, form: { setFieldValue }, ...props }) => (
  <Menu
    {...field}
    {...props}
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
}) => {
  useEffect(() => {
    setValidationAction(submitForm)
  })
  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            <label htmlFor="name">Organization Name</label>

            <UiField
              name="name"
              component={TextFieldComponent}
              // onChange={handleChange}
              value={values.name}
              // onChange={event => setName(event.target.value)}
            />
            <ErrorMessage name="name" component={ErrorText} />

            <label htmlFor="email">Organization Email</label>
            <UiField
              name="email"
              component={TextFieldComponent}
              // value={values.email}
              // onChange={event => setEmail(event.target.value)}
            />
            <ErrorMessage name="email" component={ErrorText} />
          </Column>
          <Column>
            <label htmlFor="agreement">Agreement </label>

            <UiField
              name="agreement"
              component={MenuComponent}
              options={options}
            />
          </Column>
        </Wraper>
      </Form>
    </div>
  )
}

const FormOrganisation = withFormik({
  displayName: 'BasicForm',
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
})(Basic)

export default FormOrganisation
