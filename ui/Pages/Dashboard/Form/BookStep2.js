/* eslint-disable camelcase */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { grid } from '@pubsweet/ui-toolkit'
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

const InputWrapperSpace = styled(InputWrapper)`
  justify-content: space-between;
  margin-left: ${props => (props.isChildren ? grid(1) : 0)};

  div {
    display: flex;
  }
`

const [WORD, PDF, XML] = ['word', 'pdf', 'xml']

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
  const wholebook = !book.settings.chapterIndependently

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
      label: s('book.orderChaptersBy.manual'),
      value: 'manual',
      selected: true,
    },
    { label: s('book.orderChaptersBy.alphabetical'), value: 'title' },
    {
      label: s('book.orderChaptersBy.chapterNumber'),
      value: 'number',
    },
    {
      label: s('book.orderChaptersBy.dateCreated'),
      value: 'created',
    },
    {
      label: s('book.orderChaptersBy.dateUpdated'),
      value: 'updated',
    },
    // {
    //   label: s('book.orderChapters.dateCreated'),
    //   value: 'metadata.date_created',
    // },
    // {
    //   label: s('book.orderChapters.dateUpdated'),
    //   value: 'metadata.date_updated',
    // },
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

            {!wholebook && (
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
            )}
            <InputWrapperSpace>
              <label htmlFor="approvalPreview">
                {s('book.requireApprovalPreview')}
              </label>
            </InputWrapperSpace>
            <InputWrapperSpace
              isChildren
              title={
                book.workflow === WORD
                  ? 'This setting is turned ON by defaut in word workflow'
                  : ''
              }
            >
              <label htmlFor="settings.approvalOrgAdminEditor">
                {s('book.approvalOrgAdminEditor')}
              </label>
              <Field
                component={ToggleComponent}
                disabled={book.workflow === WORD}
                name="settings.approvalOrgAdminEditor"
              />

              <ErrorMessage
                component={ErrorText}
                name="settings.approvalOrgAdminEditor"
              />
            </InputWrapperSpace>
            <InputWrapperSpace isChildren>
              <label htmlFor="settings.approvalPreviewer">
                {s('book.approvalPreviewer')}
              </label>
              <Field
                component={ToggleComponent}
                disabled
                name="settings.approvalPreviewer"
              />

              <ErrorMessage
                component={ErrorText}
                name="settings.approvalPreviewer"
              />
            </InputWrapperSpace>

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
                disabled
                name="settings.ignoreBookOrderFile"
              />
            </InputWrapperSpace>
          </Column>

          <Column grow={0}>
            {(displayPDFdownload.show || createDisplayPDFdownload.show) && (
              <>
                {displayPDFdownload.show && (
                  <InputWrapper>
                    <label htmlFor="displayPDF">
                      {`${s('book.displayPDF')} ${
                        wholebook ? ': wholebook' : ''
                      }`}
                    </label>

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
                      {`${s('book.createdisplayPDF')} ${
                        wholebook ? ':wholebook' : ''
                      }`}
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

                {!wholebook && (
                  <>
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
              </>
            )}

            {errors?.settings?.publishPdfDownload ? (
              <ErrorText>{errors.settings.publishPdfDownload}</ErrorText>
            ) : null}
          </Column>
        </ColumnWraper>

        <br />

        <br />

        <strong>{s('book.tableOfContents')}</strong>

        <ColumnWraper>
          {!wholebook && (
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
                  {s('book.orderChaptersBy.name')}
                </label>

                <Field
                  component={SelectComponent}
                  name="settings.toc.order_chapters_by"
                  options={orderChapterOptions}
                />
              </InputWrapper>
            </Column>
          )}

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
      book,
      settings: {
        citationType: null,
        ignoreBookOrderFile: (book || {})?.settings?.chapterIndependently,
        multiplePublishedVersions:
          (values || {}).multiplePublishedVersions || false,
        publishPdfDownload: (values || {}).publishPdfDownload || false,
        createdisplayPDFDownload:
          (values || {}).createdisplayPDFDownload || false,
        approvalOrgAdminEditor:
          book.workflow === 'word' ||
          (values || {}).settings?.approvalOrgAdminEditor ||
          false,
        approvalPreviewer: (values || {}).settings?.approvalPreviewer || false,
        wholeBook: false,
        eachChapter: (values || {}).eachChapter || false,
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

  validate: (values, obj) => {
    const errors = { settings: {} }
    const { workflow, settings } = values.book

    const {
      publishPdfDownload,
      createdisplayPDFDownload,
      eachChapter,
      wholeBook,
      citationType,
    } = values.settings

    const { chapterIndependently } = obj.book.settings
    const hasSelectedOne = eachChapter || wholeBook

    if (chapterIndependently) {
      if (publishPdfDownload && !hasSelectedOne)
        errors.settings.publishPdfDownload =
          'You must select at least one option'

      if (createdisplayPDFDownload && !hasSelectedOne)
        errors.settings.publishPdfDownload =
          'You must select at least one option'
    }

    if (
      workflow === 'word' &&
      settings?.chapterIndependently &&
      (citationType < 0 || citationType === null)
    ) {
      errors.settings.citationType = 'Citation style is required'
    }

    return errors
  },
})(Basic)

export default FormBook
