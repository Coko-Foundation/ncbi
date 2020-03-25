/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Menu as UiMenu } from '@pubsweet/ui'
import styled from 'styled-components'
import config from 'config'

import { Toggle } from '../../../../components'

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
const isAdminOptions = [
  { label: 'Yes', value: true },
  { label: 'No', value: false },
]

const ToggleAdmin = ({ field, form: { setFieldValue }, ...props }) => (
  <Toggle
    label="Org Admin"
    // labelChecked="Org Admin"
    field={field}
    {...props}
    value={props.value}
  />
)
const ToggleTeam = ({ field, form: { setFieldValue }, ...props }) => (
  <Toggle label={props.team} field={field} {...props} value={props.value} />
)
const team = []

Object.keys(config.authsome.teams).forEach((item, data) => {
  team.push({
    teamRole: item,
    name: config.authsome.teams[item].name,
    checked: false,
  })
})

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  handleChange,
  values,
  errors,
}) => {
  useEffect(() => {
    setValidationAction(submitForm)
  })
  console.log('TEAM-------', config.authsome.teams)

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            {/* <UiField name="id" component={TextFieldComponent} type="hidden" /> */}

            <label htmlFor="givenName">Given Name *</label>
            <UiField name="givenName" component={TextFieldComponent} />
            {errors.name && (
              <ErrorMessage name="givenName" component={ErrorText} />
            )}

            <label htmlFor="surname">Surname *</label>
            <UiField name="surname" component={TextFieldComponent} />
            {errors.surname && (
              <ErrorMessage name="surname" component={ErrorText} />
            )}

            <label htmlFor="username">Username *</label>
            <UiField name="username" component={TextFieldComponent} />
            {errors.username && (
              <ErrorMessage name="username" component={ErrorText} />
            )}

            <label htmlFor="email">Email *</label>
            <UiField name="email" component={TextFieldComponent} />
            {errors.email && (
              <ErrorMessage name="email" component={ErrorText} />
            )}
          </Column>

          <Column>
            <label htmlFor="isAdmin">Admin</label>
            <UiField name="isAdmin" component={ToggleAdmin} />
            {errors.isAdmin && (
              <ErrorMessage name="isAdmin" component={ErrorText} />
            )}

            <label htmlFor="team">Team</label>
            {team.map(item => (
              <UiField
                team={item.name}
                name="teams1"
                component={ToggleTeam}
                options={isAdminOptions}
                value={
                  values.teams &&
                  values.teams.filter(value => value.name === item.name)
                    .length > 0
                    ? 'true'
                    : 'false'
                }
              />
            ))}

            <label htmlFor="isAceppted">Accepted by organisation</label>
            <UiField
              name="isAceppted"
              component={MenuComponent}
              options={isAdminOptions}
            />
            {errors.isAceppted && (
              <ErrorMessage name="isAceppted" component={ErrorText} />
            )}
          </Column>
        </Wraper>
      </Form>
    </div>
  )
}

const UserForm = withFormik({
  handleSubmit: (values, { setSubmitting, props: { submitFn } }) => {
    const submitValues = {
      id: values.id,
      email: values.email,
      givenName: values.givenName,
      surname: values.surname,
      teams: {
        assign: values.teams.map(item => item.id),
      },
    }

    submitFn(submitValues)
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

    // teams: {
    //   assign:  values.team.filter(value => value.name === item.name),
    //   remove: [ID] ---> the ids of team you want to remove

    // }

    // console.log(props)

    // teams.map(item =>
    //   values.team.filter(value => value.name === item.name).length > 0
    //     ? 'true'
    //     : 'false',
    // )

    return {
      givenName: values.givenName || '',
      surname: values.surname || '',
      username: values.username || '',
      email: values.email || '',
      teams: values.teams || [],
    }
  },

  validate: values => {
    const errors = {}

    !values.username ? (errors.username = 'username is Required') : null

    !values.email ? (errors.email = 'Email is Required') : null
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    return errors
  },

  validateOnChange: true,
})(Basic)

export default UserForm
