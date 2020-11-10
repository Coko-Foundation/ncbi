/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field } from 'formik'
import {
  Toggle,
  Column,
  ColumnWraper,
  TextFieldComponent,
} from '../../../../components'

const ToggleTeam = ({
  field,
  form: { setFieldValue, values },
  team,
  ...props
}) => {
  const teamName = team.name === 'Org Admin' ? 'Organization Admin' : team.name
  return (
    <Toggle
      label={teamName}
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
}

const ToggleStatus = ({ field, form: { setFieldValue } }) => (
  <Toggle
    label="Disabled"
    labelChecked="Enabled"
    onClick={value => {
      setFieldValue(field.name, value === true ? 'enabled' : 'disabled')
    }}
    value={field.value === 'enabled'}
  />
)

const Basic = ({
  submitForm,
  handleSubmit,
  formikFormRef,
  values,
  errors,
  isValid,
  organisation,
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
        <ColumnWraper>
          <Column>
            <Field
              name="givenName"
              label="Given Name *"
              component={TextFieldComponent}
            />

            <Field
              name="username"
              label="Username *"
              component={TextFieldComponent}
            />

            <label htmlFor="team">Organization Roles</label>
            {values.allTeams
              .filter(
                team => team.role === 'orgAdmin' || team.role === 'editor',
              )
              .map(item => (
                <Field
                  team={item}
                  name={item.role}
                  component={ToggleTeam}
                  disabled={values.teams.status === 'disabled'}
                  value={
                    values.teams.assign.find(id => id === item.id) !== undefined
                  }
                />
              ))}
          </Column>
          <Column>
            <Field
              name="surname"
              label="Surname *"
              component={TextFieldComponent}
            />
            <Field
              name="email"
              label="Email *"
              component={TextFieldComponent}
            />

            <label htmlFor="teams.status">Organization Membership</label>
            <Field name="teams.status" component={ToggleStatus} />
          </Column>
          <Column>
            {organisation.organizationType === 'founder' ? (
              <>
                <Field
                  name="verificationAwardNumber"
                  label="Verification award number"
                  component={TextFieldComponent}
                />
              </>
            ) : null}
          </Column>
        </ColumnWraper>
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
    console.log(assign, teams)
    return {
      allTeams: teams,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
      verificationAwardNumber: values.verificationAwardNumber || '',
      teams: {
        assign,
        remove,
        status: values.status,
      },
      username: values.username || '',
    }
  },

  validate: values => {
    const errors = {}

    !values.givenName ? (errors.givenName = 'Given name is Required') : null

    !values.surname ? (errors.surname = 'Surname is Required') : null

    !values.username ? (errors.username = 'Username is Required') : null

    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    !values.email ? (errors.email = 'Email is Required') : null
    return errors
  },

  validateOnChange: true,
})(Basic)

export default UserForm
