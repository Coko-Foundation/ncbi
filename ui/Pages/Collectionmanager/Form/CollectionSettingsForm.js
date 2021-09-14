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

const publicationDateOptions = [
  { label: 'Year (YYYY)', value: 'YYYY' },
  { label: 'Year range (YYYY-YYYY)', value: 'YYYY-YYYY' },
]

const Basic = ({
  submitForm,
  handleSubmit,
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

              <InputWrapper>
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
              />
            </ChildInput>
          </Column>
        </ColumnWraper>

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
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormCollection = withFormik({
  handleSubmit: ({ setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values: incomingValues }) => {
    let values = incomingValues

    if (!incomingValues || !incomingValues.settings) {
      values = { settings: { toc: {} } }
    }

    return {
      publisherName: values.publisherName || '',
      publisherLocation: values.publisherLocation || '',
      publisherDate: values.publisherDate || '',
      settings: {
        group_books_by: values.settings.group_books_by,
        order_books_by: values.settings.order_books_by,
        author_manuscript: values.settings.author_manuscript,
        prepublication_draft: values.settings.prepublication_draft,
        toc: {
          contributors: values.settings.toc.contributors || false,
          fullBookCitations: values.settings.toc.fullBookCitations || false,
        },
      },
    }
  },

  validate: values => {
    const errors = {}
    return errors
  },
})(Basic)

export default FormCollection
