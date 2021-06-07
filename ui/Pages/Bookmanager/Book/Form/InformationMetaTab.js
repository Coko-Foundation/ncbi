/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-unused-expressions */
/* eslint-disable camelcase */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useEffect, useState } from 'react'
import { withFormik, Form, Field } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { useDropzone } from 'react-dropzone'
import 'react-datepicker/dist/react-datepicker.css'
import { grid } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import moment from 'moment'
import styled from 'styled-components'
import config from 'config'
import {
  MemorizedWax,
  DateFields,
  Column,
  ColumnWraper,
  SelectComponent,
  TextFieldComponent,
  CoverComponent,
} from '../../../../components'

// #region  Styled Components
const Wrapper = styled.div`
  display: flex;
  padding: ${grid(2)};

  > form {
    flex-grow: 1;
  }
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin-bottom: ${grid(2)};
`
// #endregion

const Basic = ({
  submitForm,
  handleSubmit,
  setFieldValue,
  errors,
  editMode,
  values,
  dateformat = 'YYYY',
  validateForm,
  fileCover,
  fileAbstract,
  formikFormRef,
  setBookData,
}) => {
  const {
    acceptedFiles: acceptedFilesCover,
    getRootProps: getRootProsCover,
    getInputProps: getInputPropsCover,
  } = useDropzone({
    accept: '.jpeg,.jpg,.png,.gif',
  })

  const {
    acceptedFiles: acceptedFilesAbstract,
    getRootProps: getRootPropsAbstract,
    getInputProps: getInputPropsAbstract,
  } = useDropzone({
    accept:
      '.jpeg,.jpg,.png,.gif,.tif, .tiff,.bmp,.eps,.raw, .cr2, .nef, .orf, .sr2',
  })

  const [fileListCover, setFileListCover] = useState([])
  const [fileListAbstract, setFileListAbstract] = useState([])

  const [urlCover, setUrlCover] = useState(null)

  const [urlAbstract, setUrlAbstract] = useState(null)

  const filenameCover =
    (fileListCover && fileListCover[0] && fileListCover[0].name) ||
    fileCover?.name

  const filenameAbstract =
    (fileListAbstract && fileListAbstract[0] && fileListAbstract[0].name) ||
    fileAbstract?.name

  useEffect(() => {
    fileCover?.id &&
      setUrlCover(
        `${config['pubsweet-client'].baseUrl}/getImage?id=${fileCover.id}&category=bookCover`,
      )

    fileAbstract?.id &&
      setUrlAbstract(
        `${config['pubsweet-client'].baseUrl}/getImage?id=${fileAbstract.id}&category=abstractCover`,
      )
  }, [])

  // const metadataValues = [
  //   { label: 'Report', value: '1' },
  //   { label: 'Books', value: '2' },
  //   { label: 'Database', value: '3' },
  //   { label: 'Documentation', value: '4' },
  // ]

  const publicationDateOptions = [
    { label: 'Print publication', value: 'Print publication' },
    { label: 'Print publication range', value: 'Print publication range' },
    { label: 'Electronic publication', value: 'Electronic publication' },
    {
      label: 'Electronic publication range',
      value: 'Electronic publication range',
    },
  ]

  useEffect(() => {
    setFileListCover(acceptedFilesCover)

    if (acceptedFilesCover && acceptedFilesCover[0]) {
      const reader = new FileReader()

      reader.onload = e => {
        setUrlCover(e.target.result)
      }

      reader.readAsDataURL(acceptedFilesCover[0]) // convert to base64 string
    }
  }, [acceptedFilesCover])

  useEffect(() => {
    setFileListAbstract(acceptedFilesAbstract)

    if (acceptedFilesAbstract && acceptedFilesAbstract[0]) {
      const reader = new FileReader()

      reader.onload = e => {
        setUrlAbstract(e.target.result)
      }

      reader.readAsDataURL(acceptedFilesAbstract[0]) // convert to base64 string
    }
  }, [acceptedFilesAbstract])

  useEffect(() => {
    setBookData(values)
  }, [values])

  const MemorizedWaxField = (waxName, waxValue, type) =>
    MemorizedWax({
      name: waxName,
      value: waxValue,
      setFieldValue,
      editorType: type,
    })

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()

      if (isEmpty(isValid)) {
        return Object.assign(values, {
          fileCover: acceptedFilesCover[0] || {},
          fileAbstract: acceptedFilesAbstract[0] || {},
        })
      }

      return false
    },
  }))

  return (
    <Wrapper>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <CoverComponent
              filename={filenameCover}
              inputProps={getInputPropsCover()}
              label="Cover"
              onCancelClick={() => {
                setFileListCover([])
                setUrlCover('')
                setFieldValue('fileIdCover', null)
              }}
              placeholder="drop cover here"
              rootProps={getRootProsCover({ className: 'dropzone' })}
              url={urlCover}
            />

            <SectionTitle>Title and Ids</SectionTitle>

            <label>Title</label>

            {MemorizedWaxField('title', values.title, 'inline')}

            {errors?.title ? <ErrorText>{errors?.title}</ErrorText> : null}

            <br />

            <label>Subtitle</label>

            {MemorizedWaxField('subTitle', values.subTitle, 'inline')}

            {errors?.subtitle ? (
              <ErrorText>{errors?.subtitle}</ErrorText>
            ) : null}

            <br />

            <label>Alternative Title</label>

            {MemorizedWaxField('altTitle', values.altTitle, 'inline')}

            {errors?.altTitle ? (
              <ErrorText>{errors?.altTitle}</ErrorText>
            ) : null}

            <br />

            <Field
              component={TextFieldComponent}
              label="Edition"
              name="edition"
              readonly={editMode}
              required
            />

            <Field
              component={TextFieldComponent}
              label="Language"
              name="metadata.language"
              readonly={editMode}
              required
            />

            <Field
              component={TextFieldComponent}
              label="PMCID / Domain ID"
              name="domain"
              readonly
            />

            <Field
              component={TextFieldComponent}
              label="BCMS ID"
              name="alias"
              readonly
            />

            {values.workflow !== 'word' && (
              <Field
                component={TextFieldComponent}
                label="Book Submit  ID"
                name="bookSubmitId"
                readonly
              />
            )}

            <Field
              component={TextFieldComponent}
              label="NLM Catalog ID"
              name="metadata.catalogId"
              readonly={editMode}
              required
            />

            <SectionTitle>Custom metadata</SectionTitle>

            <Field
              component={TextFieldComponent}
              disabled
              label="Name"
              name="metadata.custom.type"
              required
            />

            <Field
              component={TextFieldComponent}
              disabled
              label="Value"
              name="metadata.custom.value"
            />
          </Column>

          <Column grow={0}>
            <SectionTitle>Publisher</SectionTitle>

            <Field
              component={TextFieldComponent}
              label="Publisher name"
              name="metadata.pub_name"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="Publisher location"
              name="metadata.pub_loc"
              readonly={editMode}
            />

            <SectionTitle>Publication Date</SectionTitle>

            <Field
              component={SelectComponent}
              label="Type"
              name="metadata.publicationType"
              options={publicationDateOptions}
            />

            {errors.formatPublicationDate && (
              <ErrorText>{errors.formatPublicationDate}</ErrorText>
            )}

            <Field
              component={DateFields}
              format={dateformat}
              label="Date of publication"
              name="metadata.pub_date"
              separator="/"
            />

            {errors?.pub_date ? (
              <ErrorText>{errors?.pub_date}</ErrorText>
            ) : null}

            <SectionTitle>Abstract</SectionTitle>

            <Field
              component={TextFieldComponent}
              label="Abstract title"
              name="abstractTitle"
              readonly={editMode}
            />

            <label>Abstract</label>

            {MemorizedWaxField('abstract', values.abstract, 'abstract')}

            {values.workflow === 'word' && (
              <CoverComponent
                filename={filenameAbstract}
                inputProps={getInputPropsAbstract()}
                label="Abstract graphic"
                onCancelClick={() => {
                  setFileListAbstract([])
                  setUrlAbstract('')
                  setFieldValue('fileId', null)
                }}
                placeholder="drop graphic here"
                rootProps={getRootPropsAbstract({ className: 'dropzone' })}
                url={urlAbstract}
              />
            )}
          </Column>
        </ColumnWraper>
      </Form>
    </Wrapper>
  )
}

const InformationMetaTab = withFormik({
  handleSubmit: ({ setSubmitting }) => setSubmitting && setSubmitting(false),
  mapPropsToValues: ({ values }) => values,
  validate: (values, ...props) => {
    const errors = {}
    !values.title && (errors.title = 'Title is required')

    !values.metadata.language &&
      (errors.metadata = { language: 'Language is required' })

    const { dateformat } = props[0]
    const { pubDate } = values.metadata
    const Year = 'YYYY'

    if (pubDate) {
      if (dateformat !== 'YYYY-YYYY') {
        const stictMode = dateformat === 'YYYY'

        const isValidDate =
          moment(pubDate, 'DD/MM/YYYY', true).isValid() ||
          moment(pubDate, dateformat, stictMode).isValid()

        pubDate && !isValidDate ? (errors.pub_date = `Not a valid date`) : null
      } else {
        let isValid = false
        const years = pubDate?.split('-') || ['', '']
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

        pubDate && !isValid
          ? (errors.pub_date = `Not a valid date range`)
          : null
      }
    }

    return errors
  },
})(Basic)

export default InformationMetaTab
