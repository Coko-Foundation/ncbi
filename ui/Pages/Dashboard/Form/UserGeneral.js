/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */

import React, { useContext, useImperativeHandle } from 'react'
import { pick, cloneDeep, omit } from 'lodash'
import { withFormik, Form, Field } from 'formik'
import styled from 'styled-components'
import { Link as UILink, Checkbox } from '@pubsweet/ui'
import { grid } from '@pubsweet/ui-toolkit'
import ConstantsContext from '../../../../app/constantsContext'
import {
  Column,
  ColumnWraper,
  TextFieldComponent,
  SelectList,
} from '../../../components'

const Link = styled(UILink)`
  padding-left: 4px;
  text-decoration: none;
`

const RolesHeader = styled.div`
  margin-bottom: ${grid(1)};
`

const Member = styled.div`
  margin-left: ${grid(1)};
`

const Basic = ({
  submitForm,
  handleSubmit,
  formikFormRef,
  values,
  isValid,
  setFieldValue,
  organizationsList,
  readonly,
}) => {
  const { s } = useContext(ConstantsContext)

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: (userForm = {}) => {
      if (isValid) {
        submitForm()

        values.teams = values.teams.map(tm =>
          pick(tm, ['id', 'role', 'name', 'members']),
        )

        const teams = []

        values.teams.forEach(x => {
          const mem = []

          x.members.forEach(u => {
            mem.push(omit(u, 'user.username'))
          })

          teams.push({ ...x, members: mem })
        })

        values.teams = teams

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

        {organizationsList.map(org => (
          <ColumnWraper key={org.id}>
            {getUserRoles(values.id, org.teams) !== null && (
              <>
                <Link to={`/organizations/${org.id}`}>{` ${org.name}`}</Link>
                <Member>{` ${getUserRoles(values.id, org.teams)} `}</Member>
              </>
            )}
          </ColumnWraper>
        ))}

        <ColumnWraper>
          <Column>
            <RolesHeader>BCMS role</RolesHeader>

            <Checkbox
              checked={values.admin}
              label={s('form.sysAdmin')}
              name="admin"
              onChange={v => {
                const newAdminValue = !values.admin

                if (newAdminValue === true)
                  setFieldValue('pdf2xmlVendor', false)

                setFieldValue('admin', newAdminValue)
              }}
            />

            <Checkbox
              checked={values.pdf2xmlVendor}
              label={s('form.pdf2xmlVendor')}
              name="pdf2xmlVendor"
              onChange={() => {
                const newVendorValue = !values.pdf2xmlVendor
                if (newVendorValue === true) setFieldValue('admin', false)
                setFieldValue('pdf2xmlVendor', newVendorValue)

                const teams = []

                values.teams.forEach(team => {
                  const tmCloned = cloneDeep(team)

                  tmCloned.members = tmCloned.members.filter(
                    mb => mb.user.id !== values.id,
                  )

                  teams.push(tmCloned)
                })

                setFieldValue('teams', teams)
              }}
            />
          </Column>

          <Column grow={0}>
            {values.admin ? (
              <SelectList
                defaultSelection={values.teams
                  .filter(
                    x =>
                      x.members.findIndex(mem => mem.user.id === values.id) >
                      -1,
                  )
                  .map(tm => ({
                    label: organizationsList.find(
                      org => org?.id === tm?.object?.objectId,
                    )?.name,
                    value: tm?.object?.objectId,
                  }))}
                description="System admins have access to all organizations. Selecting specific organizations here will notify this user of the organization's activity."
                label="Organization access"
                onChange={optionsSelected => {
                  const teams = []

                  optionsSelected.forEach(optSelected => {
                    organizationsList.forEach(org => {
                      const organisation = cloneDeep(org)

                      const tm = organisation.teams.find(
                        t => t.role === 'sysAdmin',
                      )

                      if (optSelected.value === organisation.id) {
                        if (!tm.members.find(v => v.user.id === values.id)) {
                          tm.members.push({
                            status: 'enabled',
                            user: { id: values.id, username: values.label },
                          })
                        }

                        teams.push(tm)
                      }
                    })
                  })

                  values.teams.forEach(item => {
                    const tmCloned = cloneDeep(item)

                    if (!teams.find(tm => tm.id === tmCloned.id)) {
                      tmCloned.members = tmCloned.members.filter(
                        mb => mb.user.id !== values.id,
                      )

                      teams.push(tmCloned)
                    }
                  })

                  setFieldValue('teams', teams)
                }}
                options={organizationsList.map(x => ({
                  label: x.name,
                  value: x.id,
                }))}
                placeholder="Select organizations"
              />
            ) : null}
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const getUserRoles = (userId, teams) => {
  const roles = []
  const userRole = teams.find(tm => tm.role === 'user')

  if (
    userRole.members?.find(x => x.user.id === userId)?.status === 'unverified'
  ) {
    return 'Membership pending'
  }

  if (
    userRole.members?.find(x => x.user.id === userId)?.status === 'disabled'
  ) {
    teams.forEach(team => {
      team.members &&
        team.members.forEach(item => {
          if (item.user.id === userId) {
            roles.push(team.name)
          }
        })
    })

    const hasroles = roles.filter(x => !x.includes('Org User')).length > 0

    const rolesList = hasroles
      ? `(${roles.filter(x => !x.includes('Org User')).join(', ')})`
      : ''

    return `Membership disabled ${rolesList} `
  }

  //  check if user is rejected from this organizations
  if (
    userRole.members?.findIndex(x => x.user.id === userId) === -1 ||
    userRole.members?.find(x => x.user.id === userId)?.status === 'rejected'
  ) {
    return null
  }

  teams.forEach(team => {
    team.members &&
      team.members.forEach(item => {
        if (item.user.id === userId && item.status === 'enabled') {
          roles.push(team.name)
        }
      })
  })

  return roles.filter(x => !x.includes('Org User')).join(', ') || 'Member'
}

const UserForm = withFormik({
  enableReinitialize: true,
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },

  mapPropsToValues: ({ values, organizationsList }) => {
    return {
      id: values.id,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
      username: values.username || '',
      pdf2xmlVendor: values.pdf2xmlVendor || false,
      admin: values.admin || false,
      teams: organizationsList
        .map(org => {
          const teams = org.teams.find(
            tm =>
              tm.role === 'sysAdmin' &&
              tm.members.find(mb => mb.user.id === values.id),
          )

          if (!teams) return null
          const teamCopy = cloneDeep(teams)
          const members = []

          teamCopy.members.forEach(mb =>
            members.push({
              user: {
                id: mb.user.id,
              },
            }),
          )

          teamCopy.members = members
          return teamCopy
        })
        .filter(el => el != null),
    }
  },

  validate: values => {
    const errors = {}

    if (!values.givenName) errors.givenName = 'Given name is Required'

    if (!values.surname) errors.surname = 'Surname is Required'

    if (!values.username) errors.username = 'Username is Required'

    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email))
      errors.email = 'Invalid email address'

    if (!values.email) errors.email = 'Email is Required'

    return errors
  },

  validateOnChange: true,
})(Basic)

export default UserForm
