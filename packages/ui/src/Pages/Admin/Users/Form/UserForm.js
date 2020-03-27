/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, Menu as UiMenu } from '@pubsweet/ui'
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
const Menu = styled(UiMenu)`
  margin-top: 25px;
`

const UiField = styled(Field)`
  width: 90%;
  margin-bottom: 15px;
`

const strToBool = s => {
  const regex = /^\s*(true|1|on)\s*$/i
  return regex.test(s)
}

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const MenuComponent = ({
  field,
  form: { setFieldValue, values },
  ...props
}) => (
  <Menu
    {...field}
    {...props}
    onChange={value => {
      console.log(value)
      setFieldValue('teams.status', value)
    }}
  />
)
const isAdminOptions = [
  { label: 'Enable', value: 'true' },
  { label: 'Disable', value: 'false' },
]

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
            {values.allTeams
              .filter(team => team.role === 'adminOrganisation')
              .map(item => (
                <UiField
                  team={item}
                  name={item.role}
                  component={ToggleTeam}
                  value={
                    values.teams.assign.find(id => id === item.id) !== undefined
                  }
                />
              ))}
            {errors.isAdmin && (
              <ErrorMessage name="isAdmin" component={ErrorText} />
            )}
            <label htmlFor="team">Team</label>
            {values.allTeams
              .filter(team => team.role !== 'adminOrganisation')
              .map(item => (
                <UiField
                  team={item}
                  name={item.role}
                  component={ToggleTeam}
                  value={
                    values.teams.assign.find(id => id === item.id) !== undefined
                  }
                />
              ))}
            <label htmlFor="isAceppted">Accepted by organisation</label>
            <UiField
              name="teams.status"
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
  handleSubmit: (
    { allTeams, ...savingValues },
    { setSubmitting, props: { submitFn } },
  ) => {
    savingValues.teams.status = strToBool(savingValues.teams.status)
    submitFn(savingValues)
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
    return {
      allTeams: teams,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
      teams: {
        assign,
        remove,
        status: values.status.toString() || 'true',
      },
      username: values.username || '',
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
