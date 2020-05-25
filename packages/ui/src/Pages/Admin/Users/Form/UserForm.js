/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { memoize } from 'lodash'
import { ErrorText, TextField } from '@pubsweet/ui'
import styled from 'styled-components'
import Select from 'react-select'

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

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const ToggleTeam = ({
  field,
  form: { setFieldValue, values },
  team,
  ...props
}) => (
  <Toggle
    label={team.name}
    onClick={value => {
      if (value) {
        const foundRemove = values.teams.remove.indexOf(team.id)
        if (foundRemove >= 0) {
          values.teams.remove.splice(foundRemove, 1)
        }
        values.teams.assign.push(team.id)
      } else {
        const foundAssign = values.teams.assign.indexOf(team.id)
        if (foundAssign >= 0) {
          values.teams.assign.splice(foundAssign, 1)
        }
        values.teams.remove.push(team.id)
      }
      setFieldValue('teams', values.teams)
    }}
    {...props}
  />
)

const ToggleStatus = ({
  field,
  form: { setFieldValue, values },
  team,
  ...props
}) => (
  <Toggle
    label="Disabled"
    labelChecked="Enabled"
    onClick={value => {
      setFieldValue(field.name, value)
    }}
    value={field.value}
    {...field}
  />
)

const opt = [
  { id: 1, value: 'true', label: 'Accepted' },
  { id: 2, value: 'false', label: 'Rejected' },
]
const MenuComponent = ({ field, form: { setFieldValue }, team, ...props }) => (
  <Select
    options={opt}
    placeholder="Pending"
    onChange={item => {
      setFieldValue(field.name, item.value === 'true')
    }}
  />
)

let initialVerified = null

const Basic = ({
  submitForm,
  handleSubmit,
  formikFormRef,
  values,
  errors,
  isValid,
}) => {
  useImperativeHandle(formikFormRef, () => ({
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
            <label htmlFor="givenName">Given Name *</label>
            <UiField name="givenName" component={TextFieldComponent} />
            {errors.givenName && (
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
          {initialVerified() ? (
            <Column>
              <label htmlFor="teams.status">Organization Membership</label>
              <UiField name="teams.status" component={ToggleStatus} />

              <label htmlFor="team">Organization Roles</label>
              {values.allTeams
                .filter(team => team.role === 'adminOrganisation')
                .map(item => (
                  <UiField
                    team={item}
                    name={item.role}
                    label="Admin"
                    component={ToggleTeam}
                    value={
                      values.teams.assign.find(id => id === item.id) !==
                      undefined
                    }
                  />
                ))}
              {errors.isAdmin && (
                <ErrorMessage name="isAdmin" component={ErrorText} />
              )}
              {values.allTeams
                .filter(team => team.role === 'editor')
                .map(item => (
                  <UiField
                    team={item}
                    name={item.role}
                    component={ToggleTeam}
                    value={
                      values.teams.assign.find(id => id === item.id) !==
                      undefined
                    }
                  />
                ))}
            </Column>
          ) : (
            <Column>
              <label htmlFor="verified">Accept user</label>
              <UiField name="teams.status" component={MenuComponent} />
              {errors.email && (
                <ErrorMessage name="verified" component={ErrorText} />
              )}
            </Column>
          )}
        </Wraper>
      </Form>
    </div>
  )
}

const UserForm = withFormik({
  enableReinitialize: true,
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },

  mapPropsToValues: ({ values, teams }) => {
    const assign = values.teams.map(team => team.id)
    const remove = teams
      .filter(team => {
        if (assign.indexOf(team.id) < 0) {
          return true
        }
        return false
      })
      .map(tm => tm.id)

    initialVerified = memoize(() => values.verified || false)

    return {
      allTeams: teams,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
      teams: {
        assign,
        remove,
        status: values.status,
      },
      username: values.username || '',
      verified: initialVerified,
    }
  },

  validate: values => {
    const errors = {}

    !values.givenName ? (errors.givenName = 'Given name is Required') : null

    !values.surname ? (errors.surname = 'Surname is Required') : null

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
