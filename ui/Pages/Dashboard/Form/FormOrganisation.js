/* eslint-disable array-callback-return */
/* eslint-disable no-console */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
import React, {
  useContext,
  useImperativeHandle,
  useState,
  useEffect,
} from 'react'
import { useQuery } from '@apollo/client'
import { withFormik, Form, Field } from 'formik'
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

const Basic = ({
  submitForm,
  handleSubmit,
  editMode,
  values,
  validateForm,
  formikFormRef,
  setFieldValue,
}) => {
  const options = []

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

  data?.sysAdmins &&
    data?.sysAdmins.map(item =>
      // eslint-disable-next-line consistent-return
      item.members.map(member => {
        if (options.findIndex(x => x.value === member.user.id) === -1)
          return options.push({
            value: member.user.id,
            label: member.user.username,
          })
      }),
    )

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
          <Column grow={0}>
            <Field
              name="name"
              label={`${s('form.label.orgName')} *`}
              component={TextFieldComponent}
            />
            <Field
              name="email"
              label={`${s('form.label.orgEmail')} *`}
              component={TextFieldComponent}
            />
          </Column>

          <Column grow={0}>
            <Field
              name="abbreviation"
              label={s('form.abbreviatedName')}
              component={TextFieldComponent}
              readonly={editMode}
            />
            {values.publisherId && (
              <Field
                name="publisherId"
                label={s('form.publisherID')}
                component={TextFieldComponent}
                readonly={editMode}
              />
            )}
          </Column>
          <Column />
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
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
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
            <br />
            <br />
            {s('form.acceptedSourceSubmissions')}
            <ColumnWraper>
              <Column grow={0}>
                <Field
                  name="settings.collections"
                  label={s('form.collections')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <Field
                  name="settings.word"
                  label={s('form.wordBook')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <Field
                  name="settings.pdf"
                  label={s('form.pdfBook')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <Field
                  name="settings.xml"
                  label={s('form.xmlBook')}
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
              description={s('form.NCBISystemAdminsDescription')}
              label={s('form.NCBISystemAdmins')}
              options={options}
              placeholder={s('form.selectUsers')}
              secondaryLabel={s('form.username')}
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
  mapPropsToValues: ({ values }) => {
    return {
      email: (values || {}).email || null,
      name: (values || {}).name || null,
      abbreviation: (values || {}).abbreviation || null,
      publisherId: values?.publisherId,
      teams: ((values || {}).teams || []).filter(tm => tm.role === 'sysAdmin'),
      settings: {
        xml: values?.settings?.xml || false,
        pdf: values?.settings?.pdf || false,
        word: values?.settings?.word || false,
        collections: values?.settings?.collections || false,
        type: values?.settings?.type || null,
      },
    }
  },
  validate: values => {
    const errors = {}

    !values.name ? (errors.name = 'Name is required') : null

    values.abbreviation?.length > 19
      ? (errors.abbreviation =
          "Abbreviated name  can't be more than 20 characters.")
      : null

    !values.abbreviation
      ? (errors.abbreviation = 'Abbreviated name is required')
      : null

    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)
      ? (errors.email = 'Invalid email address')
      : null

    !values.email ? (errors.email = 'Email is required') : null

    if (values.abbreviation) {
      !/^[0-9A-Za-z_]+$/i.test(values.abbreviation)
        ? (errors.abbreviation =
            'Abbreviated name may only contain letters, numbers, and underscore character')
        : null
    }

    return errors
  },
})(Basic)

export default FormOrganisation
