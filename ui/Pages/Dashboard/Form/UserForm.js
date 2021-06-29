/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/label-has-for */

import React, { useImperativeHandle } from 'react'
import styled from 'styled-components'
import { withFormik, Form, Field, getIn } from 'formik'
import { cloneDeep, keyBy, omit } from 'lodash'
import { v4 as uuid } from 'uuid'

import { grid } from '@pubsweet/ui-toolkit'

import {
  Toggle,
  Column,
  ColumnWraper,
  TextFieldComponent,
} from '../../../components'

const RolesWrapper = styled.div`
  display: flex;
  flex-direction: column;

  > div {
    margin-top: ${grid(2)};
  }
`

const ToggleTeam = ({
  field,
  form: { setFieldValue, values },
  team,
  name,
  ...props
}) => {
  const teamName = team.name === 'Org Admin' ? 'Organization Admin' : team.name
  return (
    <Toggle
      label={teamName}
      onClick={value => {
        const currentValue = getIn(values, field.name)

        if (value) {
          setFieldValue(field.name, {
            ...currentValue,
            user: { id: values.id },
            status: 'enabled',
          })
        } else {
          delete currentValue.user
          setFieldValue(field.name, currentValue)
        }
      }}
      {...props}
    />
  )
}

const ToggleStatus = ({ field, form: { setFieldValue, values }, ...props }) => (
  <Toggle
    label="Disabled"
    labelChecked="Enabled"
    onClick={value => {
      const currentValue = values.teamMembers.map(tm => ({
        ...tm,
        status: value === true ? 'enabled' : 'disabled',
      }))

      setFieldValue(field.name, currentValue)
    }}
    {...props}
  />
)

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
  organisation = {},
}) => {
  useImperativeHandle(formikFormRef, () => ({
    triggerSave: (userForm = {}) => {
      if (isValid) {
        submitForm()

        const formData = cleanObject(values)
        formData.teamMembers = keyBy(formData.teamMembers, 'role')

        formData.teams = (userForm.teams || []).map(tm => {
          tm = cloneDeep(tm)

          tm.members = tm.members.filter(mem => mem.user?.id !== formData.id)

          if (formData.teamMembers[tm.role].user?.id === formData.id) {
            tm.members.push(
              omit(formData.teamMembers[tm.role], ['role', 'name']),
            )
          }

          return tm
        })

        return omit(formData, ['teamMembers', 'id'])
      }

      return false
    },
  }))

  const memberIndex = values.teamMembers.findIndex(tm => tm.role === 'user')

  const { status } = values.teamMembers.find(tm => tm.role === 'user')

  const readonly = status === 'unverified'

  const filterRolesPublisher = team =>
    team.role === 'editor' ||
    team.role === 'orgAdmin' ||
    team.role === 'previewer' ||
    team.role === 'author'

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
            <RolesWrapper>
              {values.teamMembers.map((item, index) => {
                if (!filter(item)) return null

                return (
                  <Field
                    checked={!!item.user}
                    component={ToggleTeam}
                    disabled={readonly || status === 'disabled'}
                    key={uuid()}
                    name={`teamMembers.${index}`}
                    team={item}
                  />
                )
              })}
            </RolesWrapper>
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
                <label htmlFor="status">Organization Membership</label>
                <RolesWrapper>
                  <Field
                    checked={
                      values.teamMembers[memberIndex].status === 'enabled'
                    }
                    component={ToggleStatus}
                    disabled={readonly}
                    name="teamMembers"
                  />
                </RolesWrapper>
              </>
            )}
          </Column>
          <Column>
            {organisation?.settings?.type === 'funder' ? (
              <>
                <Field
                  component={TextFieldComponent}
                  label="Verification award number"
                  name={`teamMembers.[${memberIndex}].awardNumber`}
                  readonly
                  value={getIn(
                    values,
                    `teamMembers.[${memberIndex}].awardNumber`,
                  )}
                />

                <Field
                  component={TextFieldComponent}
                  label="Institutional affiliation"
                  name={`teamMembers.[${memberIndex}].awardeeAffiliation`}
                  value={getIn(
                    values,
                    `teamMembers.[${memberIndex}].awardeeAffiliation`,
                  )}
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

  mapPropsToValues: ({ values }) => {
    const teamMembers = []

    values.teams.forEach(team => {
      teamMembers.push({
        role: team.role,
        name: team.name,
        ...team.members.find(tm => tm.user.id === values.id),
      })
    })

    return {
      teamMembers,
      id: values.id,
      email: values.email || '',
      givenName: values.givenName || '',
      surname: values.surname || '',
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
