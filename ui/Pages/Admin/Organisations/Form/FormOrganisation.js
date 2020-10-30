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
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { isEmpty } from 'lodash'
import { Radio } from '@pubsweet/ui'
import styled from 'styled-components'
import ConstantsContext from '../../../../../app/constantsContext'
import {
  TextFieldComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
  SelectList,
} from '../../../../components'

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
        return values
      }
      return false
    },
  }))
  const { s } = useContext(ConstantsContext)
  const [checkedOption, setCheckedOption] = useState(
    values.organizationType || 'publisher',
  )

  useEffect(() => {
    if (checkedOption) {
      setFieldValue('organizationType', checkedOption)
    }
  }, [checkedOption])
  return (
    <>
      <Form onSubmit={handleSubmit} style={{ width: '100%' }}>
        <ColumnWraper>
          <Column>
            <Field
              name="name"
              label={s('form.label.orgName')}
              component={TextFieldComponent}
              readonly={editMode}
            />
          </Column>

          <Column>
            <Field
              name="email"
              label={s('form.label.orgEmail')}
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
              name="orgType"
              onChange={() => setCheckedOption('publisher')}
            />
            <Radio
              label={s('form.label.founder')}
              checked={checkedOption === 'founder'}
              name="organizationType"
              onChange={() => setCheckedOption('founder')}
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
                <br />
                <Field
                  name="acceptedSourceSubmissions.word.bookCompProcessing"
                  label={s('form.label.bookCompProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
              </Column>
              <Column>
                <SubTitle>PDF</SubTitle>
                <Field
                  name="acceptedSourceSubmissions.pdf.bookProcessing"
                  label={s('form.label.bookProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <Field
                  name="acceptedSourceSubmissions.pdf.bookCompProcessing"
                  label={s('form.label.bookCompProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
              </Column>
              <Column>
                <SubTitle>XML</SubTitle>

                <Field
                  name="acceptedSourceSubmissions.xml.bookProcessing"
                  label={s('form.label.bookProcessing')}
                  component={ToggleComponent}
                  readonly={editMode}
                />
                <Field
                  name="acceptedSourceSubmissions.xml.bookCompProcessing"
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
              options={[{ value: '1', label: 'test user' }]}
              placeholder="Select users"
              secondaryLabel="Username"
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
    organizationType: (values || {}).organizationType || null,
    acceptedSourceSubmissions: {
      pdf: {
        bookCompProcessing:
          (values || {}).acceptedSourceSubmissions?.pdf.bookCompProcessing ||
          false,
        bookProcessing:
          (values || {}).acceptedSourceSubmissions?.pdf.bookProcessing || false,
      },
      word: {
        bookCompProcessing:
          (values || {}).acceptedSourceSubmissions?.word.bookCompProcessing ||
          false,
      },
      xml: {
        bookCompProcessing:
          (values || {}).acceptedSourceSubmissions?.xml.bookCompProcessing ||
          false,
        bookProcessing:
          (values || {}).acceptedSourceSubmissions?.xml.bookProcessing || false,
      },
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
