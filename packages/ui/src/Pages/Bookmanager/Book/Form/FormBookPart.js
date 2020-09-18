/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable camelcase */
/* eslint-disable prefer-destructuring */
import config from 'config'
import React, { useImperativeHandle, useEffect, useState } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import {
  TextFieldComponent,
  TextAreaFieldComponent,
  IconButton,
} from '../../../../components'
import { AuthorsContainer } from './AuthorsContainer'

// #region  Styled Components
const TabContainer = styled.div`
  border-bottom: 1px solid ${th('colorGrey')};
  display: flex;
`
const TabTitle = styled.div`
  border: 1px solid ${th('colorGrey')};
  border-bottom: 0;
  margin-bottom: -1px;
  border-top-right-radius: ${th('borderRadius')};
  border-top-left-radius: ${th('borderRadius')};
  padding: 10px;
  background: #fff;
`
// #endregion

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  setFieldValue,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  ...props
}) => {
  useImperativeHandle(props.formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()
      return isEmpty(isValid) ? values : false
    },
  }))

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <div>
          <Field
            component={TextFieldComponent}
            label="title"
            name="title"
            readonly={editMode}
          />

          <ErrorMessage component={ErrorText} name="title" />
          <br />
          <Field
            component={TextAreaFieldComponent}
            label="Content"
            name="Content"
            readonly={editMode}
          />

          <ErrorMessage component={ErrorText} name="Content" />
        </div>
        <br />
        <TabContainer>
          <TabTitle>
            Editors{' '}
            <IconButton icon="plus" primary size="small">
              Add editor
            </IconButton>
          </TabTitle>
        </TabContainer>
        <AuthorsContainer errors={errors} type="editor" values={values} />
      </Form>
    </div>
  )
}

const FormBookPart = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    title: values.title || '',
    description: values.description || '',
  }),
  validate: (values, ...props) => {
    const errors = {}
    !values.title ? (errors.title = 'Title is required') : null
    return errors
  },
})(Basic)

export default FormBookPart
