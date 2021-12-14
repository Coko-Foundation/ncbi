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
} from '../../../../components'

const Root = styled.div`
  padding: 16px;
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
  validateForm,
  formikFormRef,
  setFieldValue,
  setData,
}) => {
  const ccOptions = [
    { label: 'CC BY', value: 'CC BY' },
    { label: 'CC BY-SA', value: 'CC BY-SA' },
    { label: 'CC BY-NC', value: 'CC BY-NC' },
    { label: 'CC BY-NC-SA', value: 'CC BY-NC-SA' },
    { label: 'CC BY-ND', value: 'CC BY-ND' },
    { label: 'CC BY-NC-ND', value: 'CC BY-NC-ND' },
  ]

  useEffect(() => {
    setData(values)
  }, [values])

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
    value: values.metadata?.copyrightStatement,
    name: 'metadata.copyrightStatement',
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
              name="metadata.copyrightHolder"
              readonly={editMode}
              required
            />
            <Field
              component={TextFieldComponent}
              label="Copyright year"
              name="metadata.copyrightYear"
              readonly={editMode}
            />
            <label>Copyright statement</label>
            {MemorizedWaxContent}
          </Column>
          <Column grow={0}>
            <SectionTitle>License</SectionTitle>
            <Field
              component={SelectComponent}
              label="Open access"
              name="metadata.openAccess"
              options={[
                { label: 'Yes', value: true },
                { label: 'No', value: false },
              ]}
            />

            <Field
              component={SelectComponent}
              label="Creative Commons license type"
              name="metadata.ccLicenseType"
              options={ccOptions}
            />

            {errors.formatPublicationDate && (
              <ErrorText>{errors.formatPublicationDate}</ErrorText>
            )}
            <Field
              component={TextFieldComponent}
              label="Other license type"
              name="metadata.otherLicenseType"
            />
            <Field
              component={TextFieldComponent}
              label="License statement"
              name="metadata.licenseStatement"
            />
          </Column>
        </ColumnWraper>
      </Form>
    </Root>
  )
}

const Permissions = withFormik({
  handleSubmit: ({ setSubmitting }) => setSubmitting && setSubmitting(false),
  mapPropsToValues: ({ values }) => values,
  validate: () => ({}),
})(Basic)

export default Permissions
