/* eslint-disable camelcase */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext, useEffect } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, Radio as uiRadio } from '@pubsweet/ui'
import { isEmpty, omit } from 'lodash'
import styled from 'styled-components'
import {
  DateFields,
  TextFieldComponent,
  SelectComponent,
  ColumnWraper,
  Column,
  Label,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const Radio = styled(uiRadio)`
  [disabled] {
    :before {
      color: #888;
    }
  }
`

const publicationDateOptions = [
  { label: 'Year (YYYY)', value: 'YYYY' },
  { label: 'Year range (YYYY-YYYY)', value: 'YYYY-YYYY' },
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]

const chapterDateOptions = [
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]

// eslint-disable-next-line no-unused-vars
const [WORD, PDF, XML, WholeBook, IndividualChapters, UploadFiles, FTP] = [
  'word',
  'pdf',
  'xml',
  'WholeBook',
  'IndividualChapters',
  'UploadFiles',
  'FTP',
]

const Basic = ({
  submitForm,
  handleSubmit,
  editMode,
  values,
  setFieldValue,
  formikFormRef,
  organization,
  isValid,
}) => {
  const { pdf, word, xml } = organization?.settings

  useEffect(() => {
    if (values.workflow === WORD) {
      setFieldValue('settings.chapterIndependently', true)
    }
  }, [values.workflow])

  const arrayWorkflows = [pdf, word, xml]

  const disableWorkflow = arrayWorkflows.filter(x => x === true).length === 1

  const disableSubmitionType = values.workflow === WORD

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()

      return isValid ? values : false
    },
  }))

  const { s } = useContext(ConstantsContext)

  const dateformat = values.settings.formatPublicationDate || 'YYYY'

  const workflows = [
    { label: 'Word', value: 'word', isDisabled: !word },
    { label: 'PDF', value: 'pdf', isDisabled: !pdf },
    { label: 'XML', value: 'xml', isDisabled: !xml },
  ]

  const collections = organization?.collections.map(x => ({
    label: x.title,
    value: x.id,
  }))

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <strong>{s('book.contentSubmition')}</strong>
        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={SelectComponent}
              label={`${s('form.collection')}`}
              name="collectionId"
              options={collections}
            />
            <Field
              component={SelectComponent}
              disabled={disableWorkflow}
              label={`${s('book.conversionWorkflow')}`}
              name="workflow"
              options={workflows}
            />
          </Column>
          <Column grow={0}>
            <ColumnWraper>
              <Column grow={0}>
                <div>{s('book.submissionType')}</div>
                <Label disabled={disableSubmitionType}>
                  <Radio
                    checked={!values.settings.chapterIndependently}
                    disabled={disableSubmitionType}
                    name="chapterIndependently"
                    onChange={event => {
                      setFieldValue('settings.chapterIndependently', false)
                    }}
                  />
                  {s('book.wholeBook')}
                </Label>
                <Label disabled={disableSubmitionType}>
                  <Radio
                    checked={values.settings.chapterIndependently}
                    disabled={disableSubmitionType}
                    name="chapterIndependently"
                    onChange={event => {
                      setFieldValue('settings.chapterIndependently', true)
                    }}
                  />
                  {s('book.individualchapters')}
                </Label>
              </Column>
              {/* {organizationType.funder && (
                <Column grow={0}>
                  <div>{s('form.contentType')}:</div>
                  <Label>
                    <Radio
                      checked={values.settings.author_manuscript}
                      name="settings.author_manuscript"
                      onChange={event => {
                        setFieldValue('settings.author_manuscript', true)
                        setFieldValue('settings.published_pdf', false)
                        setFieldValue('settings.prepublication_draft', false)
                      }}
                    />
                    {s('form.authorManuscript')}
                  </Label>
                  <Label>
                    <Radio
                      checked={values.settings.published_pdf}
                      name="settings.published_pdf"
                      onChange={event => {
                        setFieldValue('settings.published_pdf', true)
                        setFieldValue('settings.author_manuscript', false)
                        setFieldValue('settings.prepublication_draft', false)
                      }}
                    />
                    {s('form.publishedPDF')}
                  </Label>

                  <Label>
                    <Radio
                      checked={values.settings.prepublication_draft}
                      name="settings.prepublication_draft"
                      onChange={event => {
                        setFieldValue('settings.published_pdf', false)
                        setFieldValue('settings.author_manuscript', false)
                        setFieldValue('settings.prepublication_draft', true)
                      }}
                    />
                    {s('form.prepublicationdraft')}
                  </Label>
                </Column>
              )} */}
            </ColumnWraper>
          </Column>
        </ColumnWraper>
        <strong>{s('book.titleInformation')}</strong>

        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label={`${s('book.title')}`}
              name="title"
            />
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
          </Column>
          <Column grow={0}>
            <Field
              component={SelectComponent}
              label={s('book.formatPublicationDate')}
              name="settings.formatPublicationDate"
              options={publicationDateOptions}
            />
            <Field
              component={DateFields}
              format={dateformat}
              label="Book publication date"
              name="metadata.pub_date"
              separator="/"
            />
            <ErrorMessage component={ErrorText} name="metadata.pub_date" />

            <Field
              component={SelectComponent}
              disabled={!values.settings.chapterIndependently}
              label={s('book.formatChapterDate')}
              name="settings.formatChapterDate"
              options={chapterDateOptions}
            />
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormBook = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values, organization }) => {
    let selectedWorkfolow = ''

    if (organization.settings.word) selectedWorkfolow = 'word'
    if (organization.settings.pdf) selectedWorkfolow = 'pdf'
    if (organization.settings.xml) selectedWorkfolow = 'xml'

    return {
      title: (values || {}).name || '',
      collectionId: null,
      organisationId: organization.id,
      workflow: selectedWorkfolow,
      settings: {
        chapterIndependently: false,
        formatPublicationDate: null,
        formatChapterDate: null,
      },
      metadata: {
        pub_date: '',
        pub_name: '',
        pub_loc: '',
      },
    }
  },

  validate: values => {
    const errors = { metadata: {}, settings: {} }
    if (!values.title) errors.title = 'Title is required'

    const { pub_date, pub_name, pub_loc } = values.metadata

    const { formatPublicationDate, formatChapterDate } = values.settings

    if (!formatPublicationDate)
      errors.settings.formatPublicationDate =
        'Format publication date is required'

    if (values.settings.chapterIndependently && !formatChapterDate) {
      errors.settings.formatChapterDate = 'Format Chapter date is required'
    }

    if (!pub_date) errors.metadata.pub_date = 'Publication date is required'

    if (!pub_name) errors.metadata.pub_name = 'Publication name is required'

    if (!pub_loc) errors.metadata.pub_loc = 'Publication location is required'

    if (
      isEmpty(errors.metadata) &&
      isEmpty(errors.settings) &&
      isEmpty(omit(errors, ['settings', 'metadata']))
    ) {
      return {}
    }

    return errors
  },
})(Basic)

export default FormBook
