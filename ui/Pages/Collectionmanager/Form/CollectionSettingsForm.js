/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { withFormik, Form, Field } from 'formik'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
// import query from '../../Admin/graphql'
import {
  SelectComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const Label = styled.div`
  font-weight: 600;
`

const publicationDateOptions = [
  { label: 'Year (YYYY)', value: 'YYYY' },
  { label: 'Year range (YYYY-YYYY)', value: 'YYYY-YYYY' },
]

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
          <Column>
            {s('form.publicationDateFormat')}
            <Field
              component={SelectComponent}
              name="settings.formatPublicationDate"
              options={publicationDateOptions}
            />
          </Column>
          <Column />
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
              name="setting.author_manuscript"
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
    publisherName: '',
    publisherLocation: '',
    publisherDate: '',
    settings: {
      group_books: false,
      formatPublicationDate: '',
      group_books_by: false,
      author_manuscript: '',
      prepublication_draft: '',
      toc: { publication_date: '' },
    },
  }),

  validate: values => {
    const errors = {}
    // !values.title ? (errors.title = 'Title is required') : null
    return errors
  },
})(Basic)

export default FormCollection
