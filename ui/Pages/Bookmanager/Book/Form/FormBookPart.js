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
import { Wax } from 'wax-prosemirror-core'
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
  background: #fff;
  border: 1px solid ${th('colorGrey')};
  border-bottom: 0;
  border-top-left-radius: ${th('borderRadius')};
  border-top-right-radius: ${th('borderRadius')};
  margin-bottom: -1px;
  padding: 10px;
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
  showContent,
  ...props
}) => {
  // eslint-disable-next-line react/destructuring-assignment
  useImperativeHandle(props.formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      return values
      // eslint-disable-next-line no-unreachable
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
            label="Title"
            name="name"
            readonly={editMode}
          />

          {showContent && (
            <>
              <br />
              <Wax value="This is some content" />

              <Field
                component={TextAreaFieldComponent}
                label="Content"
                name="content"
                readonly={editMode}
              />
              <ErrorMessage component={ErrorText} name="content" />
            </>
          )}
        </div>
        <br />
        <TabContainer>
          <TabTitle>Editors </TabTitle>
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
    name: values.title || '',
    content: values.abstract || '',
    metadata: {
      editor: values.metadata?.author || [],
    },
  }),
  validate: (values, ...props) => {
    const errors = {}
    !values.name ? (errors.name = 'Title is required') : null
    return errors
  },
})(Basic)

export default FormBookPart
