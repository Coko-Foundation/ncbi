/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
// Render Prop
import React, { useState } from 'react'
import { Button, ErrorText, TextField, Menu as UiMenu } from '@pubsweet/ui'
import styled from 'styled-components'
import { Formik, Form, Field, ErrorMessage } from 'formik'
// import { Select } from '../FormElements'

const Wraper = styled.div`
  display: flex;
`
const Column = styled.div`
  width: 50%;
  display: inline-block;
`
const Menu = styled(UiMenu)`
  margin-top: 25px;
`

const UiField = styled(Field)`
  margin: 10px;
  width: 90%;
`
const options = [
  { value: '1', label: 'Signed' },
  { value: '0', label: 'Pending' },
]

const formValidation = ({ agreement, email, name }) => {
  const errors = {}
  !name ? (errors.name = 'Name is Required') : (errors.name = null)

  !email ? (errors.email = 'Email is Required') : (errors.email = null)
  !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)
    ? (errors.email = 'Invalid email address')
    : (errors.email = null)

  return errors
}

const Basic = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  // eslint-disable-next-line no-unused-vars
  const [agreement, setAgreement] = useState('')
  const [editMode, setEditMode] = useState(false)

  return (
    <div>
      <h1> Create/update Organization </h1>
      <Formik
        initialValues={{ agreement, email, name }}
        validate={() => formValidation({ agreement, email, name })}
        // eslint-disable-next-line no-shadow
        onSubmit={(values, { setSubmitting }) => {
          // eslint-disable-next-line no-alert
          alert(agreement, email, name)
          setSubmitting(false)
          setEditMode(false)
        }}
      >
        {({ isSubmitting }) => (
          <Form>
            <Wraper>
              <Column>
                <label htmlFor="name">Organization Name</label>

                <UiField
                  type="text"
                  name="name"
                  component={TextField}
                  value={name}
                  onChange={event => setName(event.target.value)}
                  readonly={!editMode}
                />
                <ErrorMessage name="name" component={ErrorText} />
              </Column>
              <Column>
                <label htmlFor="email">Organization Email</label>
                <UiField
                  type="text"
                  name="email"
                  component={TextField}
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  readonly={!editMode}
                />
                <ErrorMessage name="email" component={ErrorText} />
              </Column>
              <Column>
                <label htmlFor="agreement">Agreement </label>
                <Menu
                  options={options}
                  value="foo"
                  onChange={value => setAgreement(value)}
                  readonly={!editMode}
                />
                <input type="hidden" id="agreement" name="agreement" />
              </Column>
            </Wraper>
            <Wraper>
              <Button
                primary
                hidden={editMode}
                onClick={() => setEditMode(true)}
              >
                Edit
              </Button>
              <Button
                primary
                type="submit"
                disabled={isSubmitting}
                hidden={!editMode}
              >
                Submit
              </Button>

              <Button hidden={!editMode} onClick={() => setEditMode(false)}>
                Cancel
              </Button>
            </Wraper>
          </Form>
        )}
      </Formik>
    </div>
  )
}
export default Basic
