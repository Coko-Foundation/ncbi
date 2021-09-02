/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import {
  ToggleComponent,
  SelectComponent,
  Line,
  InputWrapper,
  ColumnWraper,
  Column,
} from '../../../../components'
import ConstantsContext from '../../../../../app/constantsContext'

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
`

const SelectWraper = styled.div`
  max-width: 350px;
`

const ChildInput = styled.div`
  label {
    color: ${th('colorText')};
    padding-left: calc(${th('gridUnit')} * 4);
    width: 38%;
  }
`

const UiText = styled.div`
  height: calc(${th('gridUnit')} * 4);
  width: 70%;
`

const Basic = ({
  setValidationAction,
  setFieldValue,
  submitForm,
  handleSubmit,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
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

  const { eachChapter, wholeBook } = values.settings
  const hasSelectedOne = eachChapter || wholeBook
  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <strong>{s('book.publishingSettings')}</strong>
        <Line />
        <Wraper>
          <InputWrapper>
            <label>{s('book.conversionWorkflow')}</label>
            <UiText>
              <strong>{values.workflow}</strong>
            </UiText>
          </InputWrapper>

          <InputWrapper>
            <label htmlFor="settings.chapterIndependently">
              {s('book.publishChaptersIndependently')}
            </label>
            <Field
              component={ToggleComponent}
              locked
              name="settings.chapterIndependently"
            />
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.chapterIndependently"
          />

          <InputWrapper>
            <label htmlFor="settings.multiplePublishedVersions">
              {s('book.supportMultiplePublishedVersions')}
            </label>

            <Field
              component={ToggleComponent}
              locked
              name="settings.multiplePublishedVersions"
              readonly={editMode}
            />
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.multiplePublishedVersions"
          />

          <InputWrapper>
            <label htmlFor="settings.publishPdfDownload">
              {s('book.displayPDF')}
            </label>
            <Field
              component={ToggleComponent}
              name="settings.publishPdfDownload"
              onClick={value => {
                setFieldValue('settings.publishPdfDownload', value)

                if (!value) {
                  setFieldValue('settings.eachChapter', value)
                  setFieldValue('settings.wholeBook', value)
                }
              }}
              readonly={editMode}
            />
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.publishPdfDownload"
          />

          <ChildInput>
            <InputWrapper>
              <label htmlFor="settings.eachChapter">
                {s('book.eachChapter')}
              </label>
              <Field
                component={ToggleComponent}
                disabled={!values.settings.publishPdfDownload}
                name="settings.eachChapter"
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="settings.eachChapter" />

            <InputWrapper>
              <label htmlFor="settings.wholeBook">{s('book.wholeBook')}</label>
              <Field
                component={ToggleComponent}
                disabled={!values.settings.publishPdfDownload}
                name="settings.wholeBook"
              />
            </InputWrapper>
            {values.settings.publishPdfDownload && !hasSelectedOne ? (
              <ErrorText>{errors.publishPdfDownload}</ErrorText>
            ) : null}
            <ErrorMessage component={ErrorText} name="settings.wholeBook" />
          </ChildInput>
          <br />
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
          <InputWrapper>
            <label htmlFor="settings.citationType">
              {s('book.citationType.name')}
            </label>
            <SelectWraper>
              <Field
                component={SelectComponent}
                name="settings.citationType"
                options={citationTypeOptions}
                readonly={editMode}
              />
            </SelectWraper>
          </InputWrapper>
          <br />
          <strong>{s('book.dateFormats')}</strong>
          <Line />
          <InputWrapper>
            <label>{s('book.formatPublicationDate')}</label>
            <SelectWraper>
              <Field
                component={SelectComponent}
                name="settings.formatPublicationDate"
                options={publicationDateOptions}
              />
            </SelectWraper>
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.formatPublicationDate"
          />
          <InputWrapper>
            <label>{s('book.formatChapterDate')}</label>
            <SelectWraper>
              <Field
                component={SelectComponent}
                name="settings.formatChapterDate"
                options={chapterDateOptions}
              />
            </SelectWraper>
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.formatChapterDate"
          />
        </Wraper>
        <strong>{s('book.tableOfContents')}</strong>
        <Line />
        <ColumnWraper>
          <Column>
            <InputWrapper>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                {s('book.groupChaptersIntoParts')}
              </label>
              <Field
                component={ToggleComponent}
                locked
                name="settings.group_chapters_in_parts"
                onClick={value => {
                  if (!value) {
                    setFieldValue('settings.add_body_to_parts', value)
                  }
                }}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.add_body_to_parts">
                {s('book.addBodyContentToParts')}
              </label>
              <Field
                component={ToggleComponent}
                disabled={!values.settings.group_chapters_in_parts}
                locked
                name="settings.add_body_to_parts"
                value={values.settings.add_body_to_parts} // this is to ecpicitly set value if we change from another component
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy.name')}
              </label>
              <Field
                component={SelectComponent}
                dataTestId="order_chapters_by"
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
                readonly={editMode}
                value="number"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.tocMaxDepth">
                {s('book.displayHeadings.name')}
              </label>
              <Field
                component={SelectComponent}
                dataTestId="tocMaxDepth"
                name="settings.toc.tocMaxDepth"
                options={displayheadingsOptions}
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <div>
              <strong>{s('book.displayChapterMetadata')}</strong>
            </div>
            <InputWrapper>
              <label htmlFor="settings.toc.contributors">
                {s('book.authors')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.contributors"
                readonly={editMode}
              />
            </InputWrapper>

            <InputWrapper>
              <label htmlFor="settings.toc.documentHistory">
                {s('book.chapterleveldates')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.documentHistory"
              />
            </InputWrapper>
          </Column>
          <Column>
            <br />
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.subtitle"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.allTitle">
                {s('book.altTitle')}
              </label>
              <Field
                component={ToggleComponent}
                name="settings.toc.allTitle"
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormBookSettings = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => ({
    settings: {
      citationType: (values || {}).settings.citationType || 0,
      chapterIndependently:
        (values || {}).settings.chapterIndependently || false,
      multiplePublishedVersions:
        (values || {}).settings.multiplePublishedVersions || false,
      publishPdfDownload: (values || {}).settings.publishPdfDownload || false,
      approvalOrgAdminEditor:
        (values || {}).settings.approvalOrgAdminEditor || false,
      approvalPreviewer: (values || {}).settings.approvalPreviewer || false,
      wholeBook: (values || {}).settings.wholeBook || false,
      eachChapter: (values || {}).settings.eachChapter || false,
      formatPublicationDate:
        (values || {}).settings.formatPublicationDate || false,
      formatChapterDate: (values || {}).settings.formatChapterDate || null,
      group_chapters_in_parts:
        (values || {}).settings.toc.group_chapters_in_parts || false,
      add_body_to_parts: (values || {}).settings.toc.add_body_to_parts || false,
      toc: {
        group_chapters_in_parts:
          (((values || {}).settings || {}).toc || {}).group_chapters_in_parts ||
          false,
        // order_parts_by:
        //   (((values || {}).settings || {}).toc || {}).order_parts_by || '',
        order_chapters_by:
          (((values || {}).settings || {}).toc || {}).order_chapters_by || '',
        tocMaxDepth:
          (((values || {}).settings || {}).toc || {}).tocMaxDepth || '',
        contributors:
          (((values || {}).settings || {}).toc || {}).contributors || false,
        documentHistory:
          (((values || {}).settings || {}).toc || {}).documentHistory || false,
        subtitle: (((values || {}).settings || {}).toc || {}).subtitle || false,
        allTitle: (((values || {}).settings || {}).toc || {}).allTitle || false,
      },
    },
    workflow: `${(values || {}).workflow} to XML`,
  }),
  validate: values => {
    const errors = {}
    const { publishPdfDownload, eachChapter, wholeBook } = values.settings
    const hasSelectedOne = eachChapter || wholeBook

    if (publishPdfDownload && !hasSelectedOne) {
      errors.publishPdfDownload = 'You must select at least one option'
    }

    return errors
  },
})(Basic)

export default FormBookSettings
