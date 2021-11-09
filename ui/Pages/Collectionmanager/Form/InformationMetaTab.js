/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useState, useEffect } from 'react'
// import config from 'config'
import { useDropzone } from 'react-dropzone'
import { withFormik, Form, Field } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import moment from 'moment'
import styled from 'styled-components'

import { serverUrl } from '../../../common/utils'

import {
  MemorizedWax,
  // DateFields,
  Column,
  ColumnWraper,
  TextFieldComponent,
  SelectComponent,
  CoverComponent,
} from '../../../components'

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
  dateformat,
  validateForm,
  formikFormRef,
  setFieldValue,
  setcollectionData,
}) => {
  useEffect(() => {
    setcollectionData(values)
  }, [values])

  const {
    acceptedFiles: acceptedFilesCover,
    getRootProps: getRootProsCover,
    getInputProps: getInputPropsCover,
  } = useDropzone({
    accept:
      '.jpeg,.jpg,.png,.gif,.tif, .tiff,.bmp,.eps,.raw, .cr2, .nef, .orf, .sr2',
  })

  const [fileListCover, setFileListCover] = useState([])

  const [urlCover, setUrlCover] = useState(null)

  useEffect(() => {
    values?.fileCover?.id &&
      setUrlCover(
        `${serverUrl}/getImage?id=${values?.fileCover.id}&category=cover`,
      )
  }, [])

  const filenameCover =
    (fileListCover && fileListCover[0] && fileListCover[0].name) ||
    values?.fileCover?.name

  const publicationDateOptions = [
    { label: 'Print publication', value: 'YYYY-YYYY' },
    { label: 'Electronic publication', value: 'YYYY-YYYY' },
    { label: 'Electronic publication range', value: 'YYYY-YYYY' },
  ]

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()

      if (isEmpty(isValid)) {
        return Object.assign(values, {
          fileCover: acceptedFilesCover[0] || {},
        })
      }

      return false
    },
  }))

  const MemorizedWaxContent = MemorizedWax({
    name: 'abstract',
    value: values.abstract,
    setFieldValue,
    editorType: 'abstract',
  })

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

  return (
    <Root>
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

            <Field
              component={TextFieldComponent}
              label="NCBI Collection title"
              name="title"
              readonly={editMode}
              required
            />

            <Field
              component={TextFieldComponent}
              label="PMCID / Domain name"
              name="domain"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="NLM Catalog ID"
              name="metadata.catalogId"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="Book series title"
              name="metadata.bookSeriesTitle"
              readonly={editMode}
              required
            />

            <Field
              component={TextFieldComponent}
              label="Book Series ID"
              name="metadata.bookSeriesId"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="Publisher ID"
              name="metadata.pub_id"
              readonly={editMode}
            />

            <SectionTitle>Custom Metadata</SectionTitle>

            <Field
              component={TextFieldComponent}
              label="Name"
              name="metadata.custom.type"
              readonly
              required
            />

            <Field
              component={TextFieldComponent}
              label="Value"
              name="metadata.custom.value"
              readonly
              required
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

            {/* <Field
              component={DateFields}
              format={dateformat}
              label="Date of publication"
              name="metadata.pub_date"
              separator="/"
            /> */}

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

            {MemorizedWaxContent}
          </Column>
        </ColumnWraper>
      </Form>
    </Root>
  )
}

const InformationCollectionMeta = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => values,
  validate: (values, ...props) => {
    const errors = {}

    if (!values.title) {
      errors.title = 'Title is required'
    }

    const { dateformat } = props[0]
    const { pubDate } = values.metadata.pub_date
    const Year = 'YYYY'

    if (pubDate) {
      if (dateformat !== 'YYYY-YYYY') {
        const stictMode = dateformat === 'YYYY'

        const isValidDate =
          moment(pubDate, 'DD/MM/YYYY', true).isValid() ||
          moment(pubDate, dateformat, stictMode).isValid()

        if (pubDate && !isValidDate) {
          errors.pub_date = `Not a valid date`
        }
      } else {
        let isValid = false
        const years = pubDate?.split('-') || ['', '']

        if (years.length < 2) {
          years.push('')
        }

        years[0] = moment(years[0], Year, true).isValid()
          ? moment(years[0], Year)
          : null

        years[1] = moment(years[1], Year, true).isValid()
          ? moment(years[1], Year)
          : null

        if (years[0] && years[1]) {
          isValid = years[0] <= years[1]
        }

        if (pubDate && !isValid) {
          errors.pub_date = `Not a valid date range`
        }
      }
    }

    return errors
  },
})(Basic)

export default InformationCollectionMeta
