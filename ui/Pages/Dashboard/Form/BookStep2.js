/* eslint-disable camelcase */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { useQuery } from '@apollo/client'
import { withFormik, Form, Field } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { isEmpty } from 'lodash'

import styled from 'styled-components'
import {
  InputWrapper,
  SelectComponent,
  CheckBoxComponent,
  ToggleComponent,
  ColumnWraper,
  Column,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'
import { getPdfDowloadSettings } from '../../../common/utils'
import query from '../graphql'

const InputWrapperSpace = styled(InputWrapper)`
  justify-content: space-between;

  div {
    display: flex;
    justify-content: end;
  }
`

// eslint-disable-next-line no-unused-vars
const [WORD, PDF, XML, FUNDER] = ['word', 'pdf', 'xml', 'funder']

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  values,
  validateForm,
  setFieldValue,
  formikFormRef,
  book,
  organizationType,
}) => {
  const removeOptions = !(book.workflow === PDF || book.workflow === XML)

  const {
    createDisplayPDFdownload,
    displayPDFdownload,
  } = getPdfDowloadSettings({ book, organizationType })

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()
      const remainingValues = []

      Object.keys(isValid).forEach((key, val) => {
        if (key !== 'metadata' && key !== 'settings') {
          remainingValues.push(key)
        }
      })

      const { metadata, settings } = isValid

      if (isEmpty(metadata) && isEmpty(settings) && isEmpty(remainingValues)) {
        // eslint-disable-next-line no-param-reassign
        values.collections = values.collections
          ? [values.collections]
          : values.collections

        return values
      }

      return false
    },
  }))

  const { s } = useContext(ConstantsContext)

  const citationTypeOptions = [
    { label: s('book.citationType.harvard'), value: 0 },
    { label: s('book.citationType.numberedSquare'), value: 1 },
    { label: s('book.citationType.numberedParentheses'), value: 2 },
    { label: s('book.citationType.harvardNumberedSquare'), value: 3 },
    { label: s('book.citationType.harvardNumberedParentheses'), value: 4 },
  ]

  const orderChapterOptions = [
    {
      label: s('book.orderChapters.manualOrder'),
      value: 'manual',
      selected: true,
    },
    { label: s('book.orderChapters.az'), value: 'alphabetical' },
    {
      label: s('book.orderChapters.chapterNumber'),
      value: 'number',
    },
    {
      label: s('book.orderChapters.dateCreated'),
      value: 'created',
    },
    {
      label: s('book.orderChapters.dateUpdated'),
      value: 'updated',
    },
  ]

  const displayheadingsOptions = [
    {
      label: s('book.displayHeadings.chapterTitle'),
      value: '1',
    },
    {
      label: s('book.displayHeadings.chapterTitleMainSectionHeadings'),
      value: '2',
    },
  ]

  const { data } = useQuery(query.GET_COLLECTIONS, {
    fetchPolicy: 'no-cache',
    variables: {
      input: {
        skip: 0,
        take: -1,
        search: {
          criteria: [
            {
              field: 'organisation_id',
              operator: { eq: values.organisationId },
            },
          ],
        },
      },
    },
  })

  const isOff = createDisplayPDFdownload.show
    ? values.settings.createdisplayPDFDownload
    : values.settings.publishPdfDownload

  // eslint-disable-next-line no-nested-ternary
  const disableEachChapter = !isOff
    ? true
    : displayPDFdownload.show
    ? !displayPDFdownload.eachChapter
    : !createDisplayPDFdownload.eachChapter

  // eslint-disable-next-line no-nested-ternary
  const disableWholeBook = !isOff
    ? true
    : displayPDFdownload.show
    ? !displayPDFdownload.wholeBook
    : !createDisplayPDFdownload.wholeBook

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <strong>{s('book.publishingSettings')}*</strong>
            <InputWrapperSpace>
              <label htmlFor="supportMultiplePublishedVersions">
                {s('book.supportMultiplePublishedVersions')}
              </label>
              <Field
                checked
                component={ToggleComponent}
                name="settings.multiplePublishedVersions"
              />
            </InputWrapperSpace>
            <InputWrapperSpace>
              <label htmlFor="approvalPreview">
                {s('book.requireApprovalPreview')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.requireApprovalPreview"
              />
            </InputWrapperSpace>
            <InputWrapperSpace
              component={ErrorText}
              name="settings.requireApprovalPreview"
            />
            {removeOptions && (
              <InputWrapper>
                <label htmlFor="settings.citationType">
                  {s('book.citationType.name')} *
                </label>
                <Field
                  component={SelectComponent}
                  name="settings.citationType"
                  options={citationTypeOptions}
                />
              </InputWrapper>
            )}
            <InputWrapperSpace>
              <label htmlFor="ignoreBookOrderFile">
                {s('book.ignoreBookOrderFile')}
              </label>
              <Field
                component={ToggleComponent}
                disabled={book.settings.chapterIndependently}
                name="settings.ignoreBookOrderFile"
              />
            </InputWrapperSpace>
          </Column>
          <Column grow={0}>
            {(displayPDFdownload.show || createDisplayPDFdownload.show) && (
              <>
                {displayPDFdownload.show && (
                  <InputWrapper>
                    <label htmlFor="displayPDF"> {s('book.displayPDF')}</label>
                    <Field
                      component={ToggleComponent}
                      name="settings.publishPdfDownload"
                      onClick={value => {
                        if (!value) {
                          setFieldValue(`settings.eachChapter`, false)
                          setFieldValue(`settings.wholeBook`, false)
                        }
                      }}
                    />
                  </InputWrapper>
                )}
                {createDisplayPDFdownload.show && (
                  <InputWrapper>
                    <label htmlFor="displayPDF">
                      {s('book.createdisplayPDF')}
                    </label>
                    <Field
                      component={ToggleComponent}
                      name="settings.createdisplayPDFDownload"
                      onClick={value => {
                        if (!value) {
                          setFieldValue(`settings.eachChapter`, false)
                          setFieldValue(`settings.wholeBook`, false)
                        }
                      }}
                    />
                  </InputWrapper>
                )}
                <InputWrapper>
                  <Field
                    checked={values.settings.eachChapter}
                    component={CheckBoxComponent}
                    disabled={disableEachChapter}
                    label={s('book.eachChapter')}
                    name="settings.eachChapter"
                    onClick={() => {
                      setFieldValue(
                        `settings.eachChapter`,
                        !values.settings.eachChapter,
                      )
                    }}
                  />
                </InputWrapper>
                <InputWrapper>
                  <Field
                    checked={values.settings.wholeBook}
                    component={CheckBoxComponent}
                    disabled={disableWholeBook}
                    label={s('book.wholeBook')}
                    name="settings.wholeBook"
                    onClick={() => {
                      setFieldValue(
                        `settings.wholeBook`,
                        !values.settings.wholeBook,
                      )
                    }}
                  />
                </InputWrapper>
              </>
            )}
            {errors?.settings?.publishPdfDownload ? (
              <ErrorText>{errors.settings.publishPdfDownload}</ErrorText>
            ) : null}
          </Column>
        </ColumnWraper>
        <br />

        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={SelectComponent}
              label={s('book.addBookToCollection')}
              name="collections"
              options={(data?.getCollections?.results || []).map(
                collection => ({
                  value: collection.id,
                  label: collection.title?.replace(/<\/?[^>]+(>|$)/g, ''),
                }),
              )}
              placeholder="Select collection"
              strong
            />
          </Column>
          <Column grow={0} />
        </ColumnWraper>
        <br />
        <strong>{s('book.tableOfContents')}</strong>
        <ColumnWraper>
          <Column grow={0}>
            <InputWrapperSpace>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                {s('book.groupChaptersIntoParts')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.group_chapters_in_parts"
                onClick={value => {
                  if (!value) {
                    setFieldValue('settings.add_body_to_parts', value)
                  }
                }}
              />
            </InputWrapperSpace>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
              />
            </InputWrapper>
          </Column>
          <Column grow={0}>
            {removeOptions && (
              <InputWrapper>
                <label htmlFor="settings.toc.add_body_to_parts">
                  {s('book.addBodyContentToParts')}
                </label>
                <Field
                  component={ToggleComponent}
                  disabled={!values.settings.group_chapters_in_parts}
                  name="settings.add_body_to_parts"
                  value={values.settings.add_body_to_parts} // this is to ecpicitly set value if we change from another component
                />
              </InputWrapper>
            )}
            <InputWrapper>
              <label htmlFor="settings.toc.tocMaxDepth">
                {s('book.displayHeadings.name')}
              </label>
              <Field
                component={SelectComponent}
                name="settings.toc.tocMaxDepth"
                options={displayheadingsOptions}
              />
            </InputWrapper>
          </Column>
        </ColumnWraper>
        <ColumnWraper>
          <Column grow={0}>
            <div>
              <strong>{s('book.displayChapterMetadata')}</strong>
            </div>
            <InputWrapperSpace>
              <label htmlFor="settings.toc.contributors">
                {s('book.contributors')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.contributors"
              />
            </InputWrapperSpace>
            <InputWrapperSpace>
              <label htmlFor="settings.toc.documentHistory">
                {s('book.chapterleveldates')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.documentHistory"
              />
            </InputWrapperSpace>
          </Column>
          <Column grow={0}>
            <br />
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <Field component={ToggleComponent} name="settings.toc.subtitle" />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.allTitle">
                {s('book.altTitle')}
              </label>
              <Field component={ToggleComponent} name="settings.toc.allTitle" />
            </InputWrapper>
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
  mapPropsToValues: ({ values, book }) => {
    return {
      collections: null,
      book,
      settings: {
        ignoreBookOrderFile: book?.settings?.chapterIndependently,
        multiplePublishedVersions:
          (values || {}).multiplePublishedVersions || false,
        publishPdfDownload: (values || {}).publishPdfDownload || false,
        createdisplayPDFDownload:
          (values || {}).createdisplayPDFDownload || false,
        wholeBook: (values || {}).wholeBook || false,
        eachChapter: (values || {}).eachChapter || false,
        requireApprovalPreview: (values || {}).requireApprovalPreview || false,
        group_chapters_in_parts: false,
        add_body_to_parts: false,
        toc: {
          order_chapters_by: 'number',
          tocMaxDepth: '1',
          allTitle: false,
          contributors: false,
          subtitle: false,
        },
      },
    }
  },

  validate: values => {
    const errors = { settings: {} }
    const { workflow, settings } = values.book

    const {
      publishPdfDownload,
      createdisplayPDFDownload,
      eachChapter,
      wholeBook,
      citationType,
    } = values.settings

    const hasSelectedOne = eachChapter || wholeBook

    publishPdfDownload && !hasSelectedOne
      ? (errors.settings.publishPdfDownload =
          'You must select at least one option')
      : null

    createdisplayPDFDownload && !hasSelectedOne
      ? (errors.settings.publishPdfDownload =
          'You must select at least one option')
      : null

    if (workflow === 'word' && settings?.chapterIndependently) {
      citationType < 0 || citationType === null
        ? (errors.settings.citationType = 'Citation style is required')
        : null
    }

    return errors
  },
})(Basic)

export default FormBook
