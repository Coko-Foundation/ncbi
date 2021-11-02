/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable prefer-destructuring */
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
import {
  MemorizedWax,
  DateInputComponent,
  Column,
  ColumnWraper,
  SelectComponent,
  TextFieldComponent,
  CoverComponent,
} from '../../../../components'

import { serverUrl } from '../../../../common/utils'

// #region  Styled Components
const Wrapper = styled.div`
  height: 100%;
  padding: ${grid(2)};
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
  validateForm,
  fileCover,
  fileAbstract,
  formikFormRef,
  setBookData,
}) => {
  const ACCEPTED_TYPES_COVER =
    '.jpeg,.jpg,.png,.gif,.tif,.tiff,.bmp,.eps,.raw,.cr2,.nef,.orf,.sr2,.psd'

  const {
    acceptedFiles: acceptedFilesCover,
    getRootProps: getRootProsCover,
    getInputProps: getInputPropsCover,
  } = useDropzone({
    accept: ACCEPTED_TYPES_COVER,
  })

  const {
    acceptedFiles: acceptedFilesAbstract,
    getRootProps: getRootPropsAbstract,
    getInputProps: getInputPropsAbstract,
  } = useDropzone({
    accept: ACCEPTED_TYPES_COVER,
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
    fileCover?.id && setUrlCover(`${serverUrl}/getImage?id=${fileCover.id}`)

    fileAbstract?.id &&
      setUrlAbstract(`${serverUrl}/getImage?id=${fileAbstract.id}`)

    !values.metadata.language && setFieldValue('metadata.language', 'en')
  }, [])

  const publicationDateOptions = [
    { label: 'Print publication', value: 'pub-print' },
    { label: 'Print publication range', value: 'pubr-print' },
    { label: 'Electronic publication', value: 'pub-electronic' },
    {
      label: 'Electronic publication range',
      value: 'pubr-electronic',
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
          fileCover: acceptedFilesCover[0] || values.fileCover,
          fileAbstract: acceptedFilesAbstract[0] || values.fileAbstract,
        })
      }

      return false
    },
  }))

  const handlePubDateTypeChange = opt => {
    const pubOptions = opt.value.split('-')
    setFieldValue('metadata.pubDate.dateType', pubOptions[0])

    setFieldValue('metadata.pubDate.publicationFormat', pubOptions[1])

    if (pubOptions[0] !== values.metadata.pubDate.dateType) {
      setFieldValue('metadata.pubDate.date', { day: '', month: '', year: '' })

      setFieldValue('metadata.pubDate.dateRange', {
        startYear: '',
        endYear: '',
      })
    }

    setFieldValue(
      'composedFieldType',
      `${values.metadata.pubDate.dateType}-${values.metadata.pubDate.publicationFormat}`,
    )
  }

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
                setFieldValue('fileCover', null)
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
              label="PMCID / Domain name"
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
              name="metadata.pubDate.type"
              onChange={opt => handlePubDateTypeChange(opt)}
              options={publicationDateOptions}
            />

            {errors.formatPublicationDate && (
              <ErrorText>{errors.formatPublicationDate}</ErrorText>
            )}
            {values.metadata.pubDate.dateType &&
              (values.metadata.pubDate.dateType === 'pub' ? (
                <Field
                  component={DateInputComponent}
                  label="Date of publication"
                  name="metadata.pubDate.date"
                />
              ) : (
                <Field
                  component={DateInputComponent}
                  isDateRange
                  label="Date of publication"
                  name="metadata.pubDate.dateRange"
                />
              ))}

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
                  setFieldValue('fileAbstract', null)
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
  mapPropsToValues: ({ values }) => {
    return {
      ...values,
      composedFieldType: '',
      metadata: {
        ...values.metadata,
        pubDate: {
          type: `${values.metadata.pubDate?.dateType}-${values.metadata.pubDate?.publicationFormat}`,
          dateType: values.metadata.pubDate?.dateType || '',
          publicationFormat: values.metadata.pubDate?.publicationFormat || '',
          date: values.metadata.pubDate?.date || {
            day: '',
            month: '',
            year: '',
          },
          dateRange: values.metadata.pubDate?.dateRange || {
            startYear: '',
            endYear: '',
          },
        },
      },
    }
  },
  validate: (values, ...props) => {
    const errors = {}
    !values.title && (errors.title = 'Title is required')

    !values.metadata.language &&
      (errors.metadata = { language: 'Language is required' })

    const { dateType, date, dateRange } = values.metadata.pubDate

    let isValidDate = false

    if (date || dateRange) {
      if (dateType === 'pub') {
        const { day, month, year } = date

        if (!day && !month && year) {
          isValidDate = moment(`${year}`, 'YYYY', true).isValid()
        } else if (!day && month && year) {
          isValidDate = moment(`${month}/${year}`, 'MM/YYYY', true).isValid()
        } else if (day && month && year) {
          isValidDate = moment(
            `${day}/${month}/${year}`,
            'DD/MM/YYYY',
            true,
          ).isValid()
        }

        if (!year) {
          errors.pub_date = `Date is required`
        }

        if (year && !isValidDate) {
          errors.pub_date = `Not a valid date`
        }
      } else {
        const { startYear, endYear } = dateRange

        if (startYear && endYear) {
          isValidDate =
            moment(startYear, 'YYYY', true).isValid() &&
            moment(endYear, 'YYYY', true).isValid() &&
            startYear <= endYear
        } else {
          isValidDate = moment(startYear, 'YYYY', true).isValid()
        }

        if (!startYear) {
          errors.pub_date = `Date is required`
        }

        if (startYear && !isValidDate) {
          errors.pub_date = `Not a valid date range`
        }
      }
    }

    return errors
  },
})(Basic)

export default InformationMetaTab
