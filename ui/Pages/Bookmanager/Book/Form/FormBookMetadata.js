/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-unused-vars */
/* eslint-disable no-debugger */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable camelcase */
/* eslint-disable prefer-destructuring */
/* stylelint-disable declaration-no-important */

import config from 'config'
import React, { useImperativeHandle, useEffect, useState } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, TextField, TextArea as uiTextArea } from '@pubsweet/ui'
import DatePicker from 'react-datepicker'
import { useDropzone } from 'react-dropzone'
import 'react-datepicker/dist/react-datepicker.css'
import { th } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import moment from 'moment'
import styled from 'styled-components'
import { MetadataTabs } from '.'
import { DateFields, IconButton } from '../../../../components'

// #region  Styled Components
const Wraper = styled.div`
  display: flex;
  justify-content: space-between;
`

const Column = styled.div`
  width: 48%;
`

const InputWrapper = styled.div`
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const CoverInputWrapper = styled.div`
  display: flex;
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const TextArea = styled(uiTextArea)`
  border: 1px dashed ${th('colorBorder')};
  margin-bottom: 0 !important;
  margin-left: auto;

  &:focus {
    border: 1px dashed ${th('colorPrimary')};
  }
`

const UiField = styled(Field)`
  height: calc(${th('gridUnit')} * 4);
  width: 70%;
`

const Label = styled.div`
  text-align: left;
  width: 30%;
`

const TextAreaField = styled(Field)`
  height: calc(${th('gridUnit')} * 20);
  width: 100%;
`

const ContainerColumn = styled.div`
  display: flex;
  flex-direction: column;
`

const Container = styled.div`
  display: flex;
`

const Dropzone = styled.div`
  align-items: center;
  background-color: #fff;
  border: 2px dashed
    ${props => (!props.isDragging ? th('colorBorder') : th('colorPrimary'))};
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: 150px;
  justify-content: center;
  margin: 8px;
  max-width: 100px;
  padding: 0;
  width: 70%;

  span {
    text-align: center;
  }
`

const ButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-around;

  button {
    height: auto;
  }
`

const Filename = styled.div`
  float: right;
  text-align: left;
`

const StyledWrapper = styled.div`
  width: 70%;

  [name='metadata.pub_date'] {
    border: none;
    border-bottom: 1px dashed gray;
    justify-content: space-around;
    overflow: hidden;
    width: 100%;
  }

  .react-datepicker-wrapper {
    width: 100%;
  }
`

// #endregion
const TextAreaFieldWrapper = styled.div`
  width: 70%;
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const TextAreaFieldComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  setFieldValue,
  errors,
  editForm,
  editMode,
  values,
  dateformat,
  validateForm,
  file,
  formikFormRef,
}) => {
  const { acceptedFiles, getRootProps, getInputProps } = useDropzone()
  const [fileList, setFileList] = useState([])

  const [url, setUrl] = useState(
    file
      ? `${config['pubsweet-client'].baseUrl}/getImage?id=${values.fileId}&category=bookCover`
      : null,
  )

  useEffect(() => {
    setFileList(acceptedFiles)
    const firsturl = acceptedFiles[0]

    if (acceptedFiles && acceptedFiles[0]) {
      const reader = new FileReader()

      reader.onload = e => {
        setUrl(e.target.result)
      }

      reader.readAsDataURL(acceptedFiles[0]) // convert to base64 string
    }
  }, [acceptedFiles])

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()

      if (isEmpty(isValid)) {
        return Object.assign(values, {
          file: acceptedFiles[0] || {},
        })
      }

      return false
    },
  }))

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <Wraper>
          <Column>
            <div>
              <CoverInputWrapper>
                <Label>
                  <label htmlFor="cover">Cover</label>
                </Label>
                <ContainerColumn>
                  <Container>
                    <Dropzone {...getRootProps({ className: 'dropzone' })}>
                      <input {...getInputProps()} />
                      {url ? (
                        <img alt="preview" height="154" src={url} />
                      ) : (
                        <span> drop cover here</span>
                      )}
                    </Dropzone>
                    <ButtonsContainer>
                      <IconButton
                        color={th('colorPrimary')}
                        icon="upload-cloud"
                        outline
                        {...getRootProps({ className: 'dropzone' })}
                        size="small"
                      >
                        Upload
                      </IconButton>
                      <IconButton
                        color={th('colorPrimary')}
                        icon="x"
                        onClick={() => {
                          setFileList([])
                          setUrl('')
                          setFieldValue('fileId', null)
                        }}
                        outline
                        size="small"
                      >
                        Remove
                      </IconButton>
                    </ButtonsContainer>
                  </Container>
                  <Filename>
                    {(fileList && fileList[0] && fileList[0].name) ||
                      file?.name}
                  </Filename>
                </ContainerColumn>
              </CoverInputWrapper>
            </div>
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
              <label htmlFor="metadata.pub_date">Date of publication</label>
              <StyledWrapper>
                <UiField
                  component={DateFields}
                  format={dateformat}
                  name="metadata.pub_date"
                  separator="/"
                />
                {errors?.pub_date ? (
                  <ErrorText>{errors?.pub_date}</ErrorText>
                ) : null}
              </StyledWrapper>
            </InputWrapper>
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
              <label htmlFor="pub_name">Publisher name</label>
              <UiField
                component={TextFieldComponent}
                name="metadata.pub_name"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="metadata.pub_name" />

            <InputWrapper>
              <label htmlFor="metadata.pub_loc">Publisher location</label>

              <UiField
                component={TextFieldComponent}
                name="metadata.pub_loc"
                readonly={editMode}
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="metadata.pub_loc" />

            <InputWrapper>
              <label htmlFor="abstract">Abstract</label>
              <TextAreaFieldWrapper>
                <TextAreaField
                  component={TextAreaFieldComponent}
                  name="abstract"
                  readonly={editMode}
                />
              </TextAreaFieldWrapper>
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
    fileId: values.file?.id,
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
  validate: (values, ...props) => {
    const errors = {}
    !values.title ? (errors.title = 'Title is required') : null
    const { dateformat } = props[0]
    const { pub_date } = values.metadata
    const Year = 'YYYY'

    if (pub_date) {
      if (dateformat !== 'YYYY-YYYY') {
        const stictMode = dateformat === 'YYYY'

        const isValidDate =
          moment(pub_date, 'DD/MM/YYYY', true).isValid() ||
          moment(pub_date, dateformat, stictMode).isValid()

        pub_date && !isValidDate ? (errors.pub_date = `Not a valid date`) : null
      } else {
        let isValid = false
        const years = pub_date?.split('-') || ['', '']
        years.length < 2 ? years.push('') : null

        years[0] = moment(years[0], Year, true).isValid()
          ? moment(years[0], Year)
          : null

        years[1] = moment(years[1], Year, true).isValid()
          ? moment(years[1], Year)
          : null

        if (years[0] && years[1]) {
          isValid = years[0] <= years[1]
        } else {
          isValid = years[0]
        }

        pub_date && !isValid
          ? (errors.pub_date = `Not a valid date range`)
          : null
      }
    }

    return errors
  },
})(Basic)

export default FormBookMetadata
