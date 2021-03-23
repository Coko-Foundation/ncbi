/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable jsx-a11y/label-has-for */
import React, {
  useContext,
  useImperativeHandle,
  useState,
  useEffect,
} from 'react'
import { useQuery } from '@apollo/client'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { isEmpty, pick, cloneDeep } from 'lodash'
import { Radio } from '@pubsweet/ui'
import styled from 'styled-components'
import query from '../graphql'

import ConstantsContext from '../../../../app/constantsContext'
import {
  TextFieldComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
  SelectList,
} from '../../../components'

const Title = styled.div`
  font-weight: 700;
`

const SubTitle = styled.div`
  font-weight: 600;
`

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  formikFormRef,
  setFieldValue,
}) => {
  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()

      if (isEmpty(isValid)) {
        const formValues = cloneDeep(values)

        if (formValues.teams.length > 0 && formValues.teams[0].members) {
          // eslint-disable-next-line no-param-reassign
          formValues.teams[0].members = formValues.teams[0].members.map(
            member => ({
              ...member,
              user: pick(member.user, ['id']),
            }),
          )

          // eslint-disable-next-line no-param-reassign
          delete formValues.teams[0].id
        }

        return formValues
      }

      return false
    },
  }))

  const { s } = useContext(ConstantsContext)

  const [checkedOption, setCheckedOption] = useState(
    values.settings.type || 'publisher',
  )

  const { data, loading } = useQuery(query.GET_SYSADMIN_USERS)

  useEffect(() => {
    if (checkedOption) {
      setFieldValue('settings.type', checkedOption)
    }
  }, [checkedOption])

  if (loading) return null

  return (
    <>
      <Form onSubmit={handleSubmit} style={{ width: '100%' }}>
        <ColumnWraper>
          <Column>
            <Field
              name="name"
              label={`${s('form.label.orgName')} *`}
              component={TextFieldComponent}
              readonly={editMode}
            />
          </Column>

          <Column>
            <Field
              name="email"
              label={`${s('form.label.orgEmail')} *`}
              component={TextFieldComponent}
              readonly={editMode}
            />
          </Column>
          <Column />
        </ColumnWraper>
        <ColumnWraper>
          <Column>
            <Title> {s('form.orgSettings')}</Title>
            <br />
            {s('form.typesOrganisation')}

            <Radio
              label={s('form.label.publisher')}
              checked={checkedOption === 'publisher'}
              name="settings.type"
              onChange={() => setCheckedOption('publisher')}
            />
            <Radio
              label={s('form.label.funder')}
              checked={checkedOption === 'funder'}
              name="settings.type"
              onChange={() => setCheckedOption('funder')}
            />
          </Column>

          <Column grow={0}>
            <br />
            <br />
            {s('form.acceptedSourceSubmissions')}
            <ColumnWraper>
              <Column>
                <SubTitle>Word</SubTitle>
                <br />
                <Field
                  name="settings.bookCompProcessing.word"
                  label={s('form.label.bookCompProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
              </Column>
              <Column>
                <SubTitle>PDF</SubTitle>
                <br />
                <Field
                  name="settings.bookProcessing.pdf"
                  label={s('form.label.bookProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <br />
                <Field
                  name="settings.bookCompProcessing.pdf"
                  label={s('form.label.bookCompProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
              </Column>
              <Column>
                <SubTitle>XML</SubTitle>
                <br />
                <Field
                  name="settings.bookProcessing.xml"
                  label={s('form.label.bookProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <br />
                <Field
                  name="settings.bookCompProcessing.xml"
                  label={s('form.label.bookCompProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
              </Column>
            </ColumnWraper>
          </Column>
        </ColumnWraper>
        <ColumnWraper>
          <Column>
            <SelectList
              description="Assign System Admins to the organization. Notifications are send to these users"
              label="NCBI System Admins"
              options={data.sysAdmins[0]?.members.map(member => ({
                value: member.user.id,
                label: member.user.username,
              }))}
              placeholder="Select users"
              secondaryLabel="Username"
              defaultSelection={values.teams[0]?.members?.map(member => ({
                value: member.user.id,
                label: member.user.username,
              }))}
              onChange={value => {
                if (values.teams.length > 0) {
                  setFieldValue('teams', [
                    {
                      ...values.teams[0],
                      members: value.map(v => ({
                        status: 'enabled',
                        user: { id: v.value },
                      })),
                    },
                  ])
                } else {
                  setFieldValue('teams', [
                    {
                      role: 'sysAdmin',
                      members: value.map(v => ({
                        status: 'enabled',
                        user: { id: v.value },
                      })),
                    },
                  ])
                }
              }}
            />
          </Column>
        </ColumnWraper>
      </Form>
    </>
  )
}

const FormOrganisation = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    email: (values || {}).email || null,
    name: (values || {}).name || null,
    teams: ((values || {}).teams || []).filter(tm => tm.role === 'sysAdmin'),
    settings: {
      bookCompProcessing: {
        xml: values?.settings?.bookCompProcessing?.xml || false,
        pdf: values?.settings?.bookCompProcessing?.pdf || false,
        word: values?.settings?.bookCompProcessing?.word || false,
      },
      bookProcessing: {
        xml: values?.settings?.bookProcessing?.xml || false,
        pdf: values?.settings?.bookProcessing?.pdf || false,
      },
      type: values?.settings?.type || null,
    },
  }),
  validate: values => {
    const errors = {}

    !values.name ? (errors.name = 'Name is required') : null

    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    !values.email ? (errors.email = 'Email is required') : null

    return errors
  },
})(Basic)

export default FormOrganisation
