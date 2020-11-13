/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable react/prop-types */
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

const ToggleStatus = ({ field, form: { setFieldValue }, ...props }) => (
  <Toggle
    label="Disabled"
    labelChecked="Enabled"
    onClick={value => {
      setFieldValue(field.name, value === true ? 'enabled' : 'disabled')
    }}
    value={field.value === 'enabled'}
    {...props}
  />
)

const Basic = ({
  submitForm,
  handleSubmit,
  formikFormRef,
  values,
  isValid,
  organisation,
  readonly,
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
  const filterRolesPublisher = team =>
    team.role === 'orgAdmin' || team.role === 'editor'

  const filterRolesFunder = team =>
    team.role === 'orgAdmin' || team.role === 'awardee'
  const filter =
    organisation?.settings?.type === 'publisher'
      ? filterRolesPublisher
      : filterRolesFunder

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column>
            <Field
              component={TextFieldComponent}
              label="Given Name *"
              name="givenName"
              readonly={readonly}
            />

            <Field
              component={TextFieldComponent}
              label="Username *"
              name="username"
              readonly={readonly}
            />

            <label htmlFor="team">Organization Roles</label>
            {values.allTeams.filter(filter).map(item => (
              <Field
                component={ToggleTeam}
                disabled={readonly || values.teams.status === 'disabled'}
                name={item.role}
                team={item}
                value={
                  values.teams.assign.find(id => id === item.id) !== undefined
                }
              />
            ))}
          </Column>
          <Column>
            <Field
              component={TextFieldComponent}
              label="Surname *"
              name="surname"
              readonly={readonly}
            />
            <Field
              component={TextFieldComponent}
              label="Email *"
              name="email"
              readonly={readonly}
            />
            {!readonly && (
              <>
                <label htmlFor="teams.status">Organization Membership</label>

                <Field
                  component={ToggleStatus}
                  disabled={readonly}
                  name="teams.status"
                />
              </>
            )}
          </Column>
          <Column>
            {organisation.settings.type === 'founder' ? (
              <>
                <Field
                  component={TextFieldComponent}
                  label="Verification award number"
                  name="verificationAwardNumber"
                  readonly={readonly}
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
