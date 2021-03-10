/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field } from 'formik'
import { Link as uiLink } from '@pubsweet/ui'
import styled from 'styled-components'
import { Column, ColumnWraper, TextFieldComponent } from '../../../components'
import { getDisplayName } from '../../../common/utils'

const Link = styled(uiLink)`
  padding-left: 4px;
  text-decoration: none;
`

const cleanObject = obj => {
  const omitTypename = (key, value) =>
    key === '__typename' ? undefined : value

  return JSON.parse(JSON.stringify(obj), omitTypename)
}

const Basic = ({
  submitForm,
  handleSubmit,
  formikFormRef,
  values,
  isValid,
  readonly,
}) => {
  useImperativeHandle(formikFormRef, () => ({
    triggerSave: (userForm = {}) => {
      if (isValid) {
        submitForm()

        const formData = cleanObject(values)

        return formData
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
          </Column>
          <Column />
        </ColumnWraper>
        {values.organizations.map(org => (
          <ColumnWraper key={org.id}>
            {getUserRoles(values.id, org.teams) !== null && (
              <>
                {`${getDisplayName(values)} is ${getUserRoles(
                  values.id,
                  org.teams,
                )} of `}
                <Link to={`/organizations/${org.id}`}>{` ${org.name}`}</Link>
              </>
            )}
          </ColumnWraper>
        ))}
      </Form>
    </div>
  )
}

const getUserRoles = (userId, teams) => {
  const roles = []
  const userRole = teams.find(tm => tm.role === 'user')

  //  check if user is rejected from this organizations
  if (
    userRole.members?.find(x => x.user.id === userId)?.status === 'rejected'
  ) {
    return null
  }

  teams.forEach(team => {
    team.members?.forEach(item => {
      if (item.user.id === userId && item.status === 'enabled') {
        roles.push(team.name)
      }
    })
  })

  return roles.filter(x => !x.includes('Org User')).join(', ') || 'member'
}

const UserForm = withFormik({
  enableReinitialize: true,
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },

  mapPropsToValues: ({ values }) => {
    return {
      id: values.id,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
      username: values.username || '',

      organizations: values.organisations || [],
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
