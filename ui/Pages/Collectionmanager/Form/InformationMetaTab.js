/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import moment from 'moment'
import styled from 'styled-components'
import {
  MemorizedWax,
  DateFields,
  Column,
  ColumnWraper,
  TextFieldComponent,
  SelectComponent,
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
}) => {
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
        return values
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

  return (
    <Root>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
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
              label="PMCID/Domain ID"
              name="metadata.domain_id"
              readonly={editMode}
            />
            <Field
              component={TextFieldComponent}
              label="NLM Catalog ID"
              name="metadata.catalog_id"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="Book series title"
              name="bookSeriesIitle"
              readonly={editMode}
              required
            />
            <Field
              component={TextFieldComponent}
              label="Book Series ID"
              name="metadata.book_series_id"
              readonly={editMode}
            />

            <Field
              component={TextFieldComponent}
              label="Publisher ID"
              name="metadata.publisher_id"
              readonly={editMode}
            />

            <SectionTitle>Custom Metadata</SectionTitle>

            <Field
              component={TextFieldComponent}
              label="Name"
              name="custom_meta_name"
              readonly
              required
            />

            <Field
              component={TextFieldComponent}
              label="Value"
              name="custom_meta_value"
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
              name="settings.formatPublicationDate"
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
              name="abstract_title"
              readonly={editMode}
            />
            <labe>Abstract</labe>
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
  mapPropsToValues: ({ values }) => {
    return {
      abstract: values.abstract || '',
      edition: values.edition || '',
      title: values.title || '',
      fileId: values.file?.id,
      metadata: {
        book_id: values.metadata?.book_id || '',
        author: values.metadata.author || [],
        editor: values.metadata.editor || [],
        language: values.metadata.language || 'English',
        pub_date: values.metadata.pub_date || '',
        pub_loc: values.metadata.pub_loc || '',
        pub_name: values.metadata.pub_name || '',
      },
    }
  },
  validate: (values, ...props) => {
    const errors = {}

    if (values.title) {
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
