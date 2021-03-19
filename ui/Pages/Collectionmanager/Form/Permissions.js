/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useEffect, useImperativeHandle } from 'react'
import { withFormik, Form, Field } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import {
  Column,
  ColumnWraper,
  TextFieldComponent,
  SelectComponent,
  MemorizedWax,
} from '../../../components'

const Root = styled.div`
  padding: 16px;
  width: 100%;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin-bottom: 16px;
`

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  editMode,
  values,
  dateformat,
  validateForm,
  formikFormRef,
  setFieldValue,
  setcollectionData,
}) => {
  useEffect(() => {
    setcollectionData(values)
  }, [values])

  const ccOptions = [
    { label: 'CC BY', value: 'CC BY' },
    { label: 'CC BY-SA', value: 'CC BY-SA' },
    { label: 'CC BY-NC', value: 'CC BY-NC' },
    { label: 'CC BY-NC-SA', value: 'CC BY-NC-SA' },
    { label: 'CC BY-ND', value: 'CC BY-ND' },
    { label: 'CC BY-NC-ND', value: 'CC BY-NC-ND' },
  ]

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

  const MemorizedWaxContent = MemorizedWax({
    editorType: 'statement',
    setFieldValue,
    value: values.settings?.copyright_statement,
    name: 'settings.copyright_statement',
  })

  return (
    <Root>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <SectionTitle>Copyright</SectionTitle>

            <Field
              component={TextFieldComponent}
              label="Copyright holder"
              name="metadata.copyright_holder"
              readonly={editMode}
              required
            />
            <Field
              component={TextFieldComponent}
              label="Copyright year"
              name="metadata.copyright_year"
              readonly={editMode}
            />
            <labe>Copyright statement</labe>
            {MemorizedWaxContent}
          </Column>
          <Column grow={0}>
            <SectionTitle>License</SectionTitle>
            <Field
              component={SelectComponent}
              label="Open access"
              name="metadata.openaccess"
              options={[
                { label: 'Yes', value: true },
                { label: 'No', value: false },
              ]}
            />

            <Field
              component={SelectComponent}
              label="Creative Commons license type"
              name="metadata.cc_license_type"
              options={ccOptions}
            />

            {errors.formatPublicationDate && (
              <ErrorText>{errors.formatPublicationDate}</ErrorText>
            )}
            <Field
              component={TextFieldComponent}
              label="Other license type"
              name="metadata.other_license_type"
            />
            <Field
              component={TextFieldComponent}
              label="License statement"
              name="metadata.license_statement"
            />
          </Column>
        </ColumnWraper>
      </Form>
    </Root>
  )
}

const Permissions = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => values,
  validate: (values, ...props) => {
    const errors = {}

    return errors
  },
})(Basic)

export default Permissions
