/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext, useMemo } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
// import query from '../../Admin/graphql'
import {
  TextFieldComponent,
  SelectComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
  Editor,
  DateFields,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const EmptyElement = styled.div`
  height: 111px;
  width: 100%;
`

const Label = styled.div`
  font-weight: 600;
`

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

  const groupBooksBy = [
    { label: s('form.year'), value: 'Year' },
    { label: s('form.volume'), value: 'Volume' },
    { label: s('form.currentArchived'), value: 'Current--Archived' },
    { label: s('form.yearCurrentArchived'), value: 'Year-Current--Archived' },
    { label: s('form.customGroups'), value: 'CustomGroups' },
  ]

  const orderBooksBy = [
    { label: s('form.year'), value: 'year' },
    { label: s('form.title'), value: 'Title' },
    { label: s('form.volume'), value: 'Volume' },
    { label: s('form.publicationDate'), value: 'PublicationDate' },
  ]

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            {`${s('form.title')}*`}
            {MemorizedWaxTitle}
            <br />{' '}
            <Field
              component={TextFieldComponent}
              label={s('form.publisherName')}
              name="metadata.pub_name"
              readonly={editMode}
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_name" />
          </Column>
          <Column grow={0}>
            <EmptyElement />
            <Field
              component={TextFieldComponent}
              label={s('form.publisherLocation')}
              name="metadata.pub_loc"
              readonly={editMode}
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_loc" />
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
        <ColumnWraper>
          <Column>
            <Label>{s('form.tableOfContents')}</Label>
            <Field
              component={ToggleComponent}
              label={s('form.groupBooksOnTOC')}
              name="settings.group_books"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.group_books', value)
                }
              }}
            />
            <label htmlFor="settings.group_books_by">
              {s('form.groupBooksBy')}
            </label>
            <Field
              component={SelectComponent}
              name="settings.group_books_by"
              options={groupBooksBy}
            />
            <label htmlFor="settings.order_books_by">
              {s('form.orderBooksBy')}
            </label>
            <Field
              component={SelectComponent}
              name="settings.order_books_by"
              options={orderBooksBy}
            />
          </Column>
          <Column>
            <Label>{s('form.displayBookMetdataTOC')}</Label>
            <Field
              component={ToggleComponent}
              label={s('form.contributors')}
              name="settings.toc.contributors"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.toc.contributors', value)
                }
              }}
            />
            <Field
              component={ToggleComponent}
              label={s('form.publisher')}
              name="settings.toc.publisher"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.toc.publisher', value)
                }
              }}
            />
            <Field
              component={ToggleComponent}
              label={s('form.publicationDate')}
              name="settings.toc.publication_date"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.toc.publication_date', value)
                }
              }}
            />
          </Column>
          <Column>
            <Label>{s('form.sourceSubmissions')}</Label>
            <br />
            <div>{s('form.acceptSubmissionAwardees')}:</div>
            <br />
            <Field
              component={ToggleComponent}
              label={s('form.authorManuscript')}
              name="settings.author_manuscript"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.author_manuscript', value)
                }
              }}
            />
            <Field
              component={ToggleComponent}
              label={s('form.publishedPDF')}
              name="settings.published_pdf"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.toc.publication_date', value)
                }
              }}
            />
            <Field
              component={ToggleComponent}
              label={s('form.prepublicationdraft')}
              name="settings.prepublication_draft"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.prepublication_draft', value)
                }
              }}
            />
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
    settings: {
      group_books: false,
      group_books_by: '',
      order_books_by: '',
      author_manuscript: false,
      prepublication_draft: false,
      toc: { publication_date: false, publisher: false, contributors: false },
    },
  }),

  validate: values => {
    const errors = {}
    !values.title ? (errors.title = 'Title is required') : null
    return errors
  },
})(Basic)

export default FormCollection
