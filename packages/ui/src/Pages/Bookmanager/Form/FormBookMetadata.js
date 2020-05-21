/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import {
  ErrorText,
  TextField as uiTextField,
  TextArea as uiTextArea,
} from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import { MetadataTabs } from './'

const Wraper = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
`
const Column = styled.div`
  width: 50%;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`

const InputWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`
const DateField = styled.input`
  margin-bottom: 0 !important;
  border: none;
  border-bottom: 1px dashed ${th('colorBorder')};

  &:focus {
    border-bottom: 1px dashed ${th('colorPrimary')};
  }
`

const TextArea = styled(uiTextArea)`
  margin-bottom: 0 !important;
  border: 1px dashed ${th('colorBorder')};
  margin-left: auto;
  &:focus {
    border: 1px dashed ${th('colorPrimary')};
  }
`

const UiField = styled(Field)`
  width: 70%;
  height: calc(${th('gridUnit')} * 4);
`

const TextAreaField = styled(Field)`
  min-width: 600px !important;
  max-width: 70% !important;
  height: calc(${th('gridUnit')} * 20);
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)
const DateComponent = ({ field, form, ...props }) => (
  <DateField type="date" {...field} {...props} />
)

const TextAreaFieldComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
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
      if (isEmpty(isValid)) {
        return values
      }
      return false
    },
  }))

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            <InputWrapper>
              <label htmlFor="title">Title *</label>
              <UiField
                component={TextFieldComponent}
                name="title"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="title" />

            <InputWrapper>
              <label htmlFor="Id">ID </label>
              <UiField
                component={TextFieldComponent}
                name="metadata.book_id"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="book_id" />

            <InputWrapper>
              <label htmlFor="language">Language </label>
              <UiField
                component={TextFieldComponent}
                name="metadata.language"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="language" />

            <InputWrapper>
              <label htmlFor="metadata.pub_date">Date of Publication</label>
              <UiField
                component={DateComponent}
                name="metadata.pub_date"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="metadata.pub_date" />

            <InputWrapper>
              <label htmlFor="edition">Edition</label>
              <UiField
                component={TextFieldComponent}
                name="edition"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="edition" />
          </Column>
          <Column>
            <InputWrapper>
              <label htmlFor="pub_name">Publisher Name</label>
              <UiField
                component={TextFieldComponent}
                name="metadata.pub_name"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="pub_name" />

            <InputWrapper>
              <label htmlFor="metadata.pub_loc">Publisher Location</label>

              <UiField
                component={TextFieldComponent}
                name="metadata.pub_loc"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="metadata.pub_loc" />

            <InputWrapper>
              <label htmlFor="abstract">Abstract</label>

              <TextAreaField
                component={TextAreaFieldComponent}
                name="abstract"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="abstract" />
          </Column>
        </Wraper>
        <MetadataTabs errors={errors} values={values} />
      </Form>
    </div>
  )
}

const FormBookMetadata = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    abstract: values.abstract || '',
    edition: values.edition || '',
    title: values.title || '',
    metadata: {
      book_id: values.metadata.book_id || '',
      author: values.metadata.author || [],
      editor: values.metadata.editor || [],
      language: values.metadata.language || 'English',
      pub_date: values.metadata.pub_date || '',
      pub_loc: values.metadata.pub_loc || '',
      pub_name: values.metadata.pub_name || '',
    },
  }),

  validate: values => {
    const errors = {}

    !values.title ? (errors.title = 'Title is required') : null

    return errors
  },
})(Basic)

export default FormBookMetadata
