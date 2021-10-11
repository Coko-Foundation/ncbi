/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  SelectComponent,
  ToggleComponent,
  InputWrapper,
  ColumnWraper,
  Column,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const Label = styled.div`
  font-weight: 600;
  min-height: 36px;
`

const ChildInput = styled.div`
  label {
    color: ${th('colorText')};
    padding-left: calc(${th('gridUnit')} * 4);
    width: 38%;
  }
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
  funderOrg = false,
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

  const { s } = useContext(ConstantsContext)

  const groupBooksBy = [
    { label: s('form.year'), value: 'year' },
    { label: s('form.volume'), value: 'volume' },
    { label: s('form.currentArchived'), value: 'status' },
    { label: s('form.yearCurrentArchived'), value: 'year-status' },
    { label: s('form.customGroupTitles'), value: 'customGroupTitles' },
  ]

  const orderBooksBy = [
    { label: s('form.title'), value: 'title' },
    { label: s('form.volume'), value: 'volume' },
    { label: s('form.publicationDate'), value: 'date' },
  ]

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <strong>{s('book.publishingSettings')}</strong>
            <InputWrapper>
              <label htmlFor="settings.requireApprovalPreview">
                {s('book.requireApprovalPreview')}
              </label>
            </InputWrapper>
            <ChildInput>
              <InputWrapper
                title={
                  (values?.workflow || '').includes('word')
                    ? 'This setting is turned ON by defaut in word workflow'
                    : ''
                }
              >
                <label htmlFor="settings.approvalOrgAdminEditor">
                  {s('book.approvalOrgAdminEditor')}
                </label>
                <Field
                  component={ToggleComponent}
                  disabled={(values?.workflow || '').includes('word')}
                  name="settings.approvalOrgAdminEditor"
                />
              </InputWrapper>
              <ErrorMessage
                component={ErrorText}
                name="settings.approvalOrgAdminEditor"
              />

              {/* <InputWrapper>
                <label htmlFor="settings.approvalPreviewer">
                  {s('book.approvalPreviewer')}
                </label>
                <Field
                  component={ToggleComponent}
                  disabled
                  name="settings.approvalPreviewer"
                />
              </InputWrapper>
              <ErrorMessage
                component={ErrorText}
                name="settings.approvalPreviewer"
              /> */}
            </ChildInput>
          </Column>
        </ColumnWraper>
        <Label>{s('book.tableOfContents')}</Label>
        <ColumnWraper>
          <Column grow={0}>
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
              disabled={!values.settings.group_books}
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
          <Column grow={0}>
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
              label="Full book citations"
              name="settings.toc.fullBookCitations"
              onClick={value => {
                if (!value) {
                  setFieldValue('settings.toc.fullBookCitations', value)
                }
              }}
            />
          </Column>

          {/* remove if organization is Publisher */}
          {funderOrg && (
            <Column>
              <Label>{s('form.sourceSubmissions')}</Label>
              <br />
              <div>{s('form.contentType')}:</div>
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
              {/* <Field
                component={ToggleComponent}
                label={s('form.publishedPDF')}
                name="settings.published_pdf"
                onClick={value => {
                  if (!value) {
                    setFieldValue('settings.toc.publication_date', value)
                  }
                }}
              /> */}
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
          )}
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
    settings: {
      group_books: false,
      group_books_by: '',
      order_books_by: '',
      author_manuscript: false,
      prepublication_draft: false,
      toc: {
        contributors: false,
        fullBookCitations: false,
      },
    },
  }),

  validate: values => {
    const errors = { settings: {} }
    if (values.settings.group_books && !values.settings.group_books_by)
      errors.settings.group_books_by = 'Group books By is required'

    if (!values.settings.order_books_by)
      errors.settings.order_books_by = 'Order books By is required'

    if (isEmpty(errors.settings)) return {}
    return errors
  },
})(Basic)

export default FormCollection
