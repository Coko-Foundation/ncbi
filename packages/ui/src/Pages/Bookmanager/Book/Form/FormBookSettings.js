/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText, Select } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import { Toggle } from '../../../../components'
import ConstantsContext from '../../../../../../client/app/constantsContext'

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
`
const SelectWraper = styled.div`
  max-width: 350px;
`
const WraperColumn = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
`
const Column = styled.div`
  width: 33.3%;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`
const Line = styled.div`
  height: 1px;
  border-bottom: 1px solid ${lighten('colorBorder', 0.1)};
`
const InputWrapper = styled.div`
  display: ${props => (props.hidden ? 'none' : 'flex')};
  align-items: flex-start;
  margin-bottom: calc(${th('gridUnit')} / 2);
  label {
    padding: 10px;
    color: ${th('colorText')};
    width: 40%;
  }
  > div {
    width: 60%;
  }
`
const ChildInput = styled.div`
  label {
    padding-left: calc(${th('gridUnit')} * 4);
    color: #404040;
    width: 38%;
  }
`

const UiField = styled(Field)`
  width: 70%;
  height: calc(${th('gridUnit')} * 4);
`
const UiText = styled.div`
  width: 70%;
  height: calc(${th('gridUnit')} * 4);
`
const NewLine = styled.div`
  width: 100%;
  height: ${th('gridUnit')};
`

const ToggleField = ({
  field,
  form: { setFieldValue, values },
  team,
  onClick,
  ...props
}) => (
  <>
    <Toggle
      dataTestId={field.name}
      onClick={
        onClick ||
        (value => {
          setFieldValue(field.name, value)
        })
      }
      value={field.value}
      {...field}
      disabled={props.disabled}
      locked={props.locked}
      title={props.locked ? 'Only System Admins can change this setting' : ''}
    />
  </>
)

const MenuComponent = ({ field, form: { setFieldValue }, team, ...props }) => (
  <Select
    menuPortalTarget={document.body}
    className={props.dataTestId}
    onChange={selected => {
      if (selected) {
        setFieldValue(field.name, selected.value)
      } else {
        setFieldValue(field.name, null)
      }
    }}
    options={props.options}
    value={props.options.filter(option => option.value === field.value)}
  />
)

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
  ...props
}) => {
  useImperativeHandle(props.formikFormRef, () => ({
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
      value: 'chapterTitle',
    },
    {
      label: s('book.displayHeadings.chapterTitleMainSectionHeadings'),
      value: 'chapterTitleMainSections',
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

  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook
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
            <UiField
              component={ToggleField}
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

            <UiField
              component={ToggleField}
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
            <UiField
              component={ToggleField}
              name="settings.publishPdfDownload"
              onClick={value => {
                setFieldValue('settings.publishPdfDownload', value)
                if (!value) {
                  setFieldValue('settings.eachChapter', value)
                  setFieldValue('settings.completeBook', value)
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
              <UiField
                component={ToggleField}
                disabled={!values.settings.publishPdfDownload}
                name="settings.eachChapter"
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="settings.eachChapter" />

            <InputWrapper>
              <label htmlFor="settings.completeBook">
                {s('book.completeBook')}
              </label>
              <UiField
                component={ToggleField}
                disabled={!values.settings.publishPdfDownload}
                name="settings.completeBook"
              />
            </InputWrapper>
            {values.settings.publishPdfDownload && !hasSelectedOne ? (
              <ErrorText>{errors.publishPdfDownload}</ErrorText>
            ) : null}
            <ErrorMessage component={ErrorText} name="settings.completeBook" />
          </ChildInput>
          <NewLine />
          <InputWrapper>
            <label htmlFor="settings.requireApprovalPreview">
              {s('book.requireApprovalPreview')}
            </label>
            <UiField
              component={ToggleField}
              name="settings.requireApprovalPreview"
              readonly={editMode}
            />
          </InputWrapper>
          <ErrorMessage
            component={ErrorText}
            name="settings.requireApprovalPreview"
          />
          <InputWrapper>
            <label htmlFor="settings.citationType">
              {s('book.citationType.name')}
            </label>
            <SelectWraper>
              <UiField
                component={MenuComponent}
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
              <UiField
                name="settings.formatPublicationDate"
                component={MenuComponent}
                options={publicationDateOptions}
              />
            </SelectWraper>
          </InputWrapper>
          <ErrorMessage
            name="settings.formatPublicationDate"
            component={ErrorText}
          />
          <InputWrapper>
            <label>{s('book.formatChapterDate')}</label>
            <SelectWraper>
              <UiField
                name="settings.formatChapterDate"
                component={MenuComponent}
                options={chapterDateOptions}
              />
            </SelectWraper>
          </InputWrapper>
          <ErrorMessage
            name="settings.formatChapterDate"
            component={ErrorText}
          />
        </Wraper>
        <strong>{s('book.tableOfContents')}</strong>
        <Line />
        <WraperColumn>
          <Column>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                {s('book.groupChaptersIntoParts')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.group_chapters_in_parts"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.order_parts_by">
                {s('book.orderPartsBy')}
              </label>
              <UiField
                component={MenuComponent}
                dataTestId="order_parts_by"
                name="settings.toc.order_parts_by"
                options={[
                  {
                    label: s('book.orderChapters.az'),
                    value: 'a-z',
                    selected: true,
                  },
                ]}
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                {s('book.orderChaptersBy')}
              </label>
              <UiField
                component={MenuComponent}
                dataTestId="order_chapters_by"
                name="settings.toc.order_chapters_by"
                options={orderChapterOptions}
                readonly={editMode}
                value="number"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.display_headings">
                {s('book.displayHeadings.name')}
              </label>
              <UiField
                component={MenuComponent}
                dataTestId="display_headings"
                name="settings.toc.display_headings"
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
              <label htmlFor="settings.toc.author">{s('book.authors')}</label>
              <UiField
                component={ToggleField}
                name="settings.toc.author"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_created">
                {s('book.orderChapters.dateCreated')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_created"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_updated">
                {s('book.orderChapters.dateUpdated')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_updated"
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">
                {s('book.subtitle')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.subtitle"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.alt_title">
                {s('book.altTitle')}
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.alt_title"
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
        </WraperColumn>
      </Form>
    </div>
  )
}

const FormBookMetadata = withFormik({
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
      completeBook: (values || {}).settings.completeBook || false,
      eachChapter: (values || {}).settings.eachChapter || false,
      requireApprovalPreview:
        (values || {}).settings.requireApprovalPreview || false,
      formatPublicationDate:
        (values || {}).settings.formatPublicationDate || false,
      formatChapterDate: (values || {}).settings.formatChapterDate || false,
      toc: {
        group_chapters_in_parts:
          (((values || {}).settings || {}).toc || {}).group_chapters_in_parts ||
          false,
        order_parts_by:
          (((values || {}).settings || {}).toc || {}).order_parts_by || '',
        order_chapters_by:
          (((values || {}).settings || {}).toc || {}).order_chapters_by || '',
        display_headings:
          (((values || {}).settings || {}).toc || {}).display_headings || '',
        author: (((values || {}).settings || {}).toc || {}).author || false,
        date_created:
          (((values || {}).settings || {}).toc || {}).date_created || false,
        date_updated:
          (((values || {}).settings || {}).toc || {}).date_updated || false,
        subtitle: (((values || {}).settings || {}).toc || {}).subtitle || false,
        alt_title:
          (((values || {}).settings || {}).toc || {}).alt_title || false,
      },
    },
    workflow: `${(values || {}).workflow} to XML`,
  }),
  validate: values => {
    const errors = {}
    const { publishPdfDownload, eachChapter, completeBook } = values.settings
    const hasSelectedOne = eachChapter || completeBook

    publishPdfDownload && !hasSelectedOne
      ? (errors.publishPdfDownload = 'You must select at least one option')
      : null
    return errors
  },
})(Basic)

export default FormBookMetadata
