/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext, useMemo } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import {
  TextFieldComponent,
  ColumnWraper,
  Column,
  Editor,
  DateFields,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  setFieldValue,
  formikFormRef,
  ...props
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

  const MemorizedWaxTitle = useMemo(
    () => (
      <Editor
        inline
        onChange={data => {
          setFieldValue('title', data)
        }}
        value={values.name}
      />
    ),
    [],
  )

  const { s } = useContext(ConstantsContext)

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            {`${s('form.title')}*`}
            {MemorizedWaxTitle}
            <ErrorMessage component={ErrorText} name="title" />
          </Column>
          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label={s('form.publisherName')}
              name="metadata.pub_name"
              readonly={editMode}
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_name" />
          </Column>
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label={s('form.publisherLocation')}
              name="metadata.pub_loc"
              readonly={editMode}
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_loc" />
          </Column>
          <Column grow={0}>
            <Field
              component={DateFields}
              format="YYYY-YYYY"
              label={s('form.publisherDate')}
              name="metadata.pub_date"
              readonly={editMode}
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_date" />
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormCollection = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    title: (values || {}).title || '',
    metadata: {
      pub_name: '',
      pub_loc: '',
      pub_date: '',
    },
  }),

  validate: values => {
    const errors = {}
    !values.title ? (errors.title = 'Title is required') : null
    return errors
  },
})(Basic)

export default FormCollection
