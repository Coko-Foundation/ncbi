/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import Select from 'react-select'
import { Toggle } from '../../../../components'

const Wraper = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${th('gridUnit')};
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
  const { eachChapter, completeBook } = values.settings
  const hasSelectedOne = eachChapter || completeBook
  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <strong>Publishing Settings</strong>
        <Line />
        <Wraper>
          <InputWrapper>
            <label>Conversion workflow</label>
            <UiText>
              <strong>{values.workflow}</strong>
            </UiText>
          </InputWrapper>

          <InputWrapper>
            <label htmlFor="settings.chapterIndependently">
              Publish chapters independently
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
              Support multiple published versions{' '}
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
              Display PDF for download{' '}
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
              <label htmlFor="settings.eachChapter">Each chapter</label>
              <UiField
                component={ToggleField}
                disabled={!values.settings.publishPdfDownload}
                name="settings.eachChapter"
              />
            </InputWrapper>
            <ErrorMessage component={ErrorText} name="settings.eachChapter" />

            <InputWrapper>
              <label htmlFor="settings.completeBook">Complete book</label>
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
              Require approval of preview before publishing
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
        </Wraper>
        <strong>Table of Contents</strong>
        <Line />
        <WraperColumn>
          <Column>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.group_chapters_in_parts">
                Group chapters into parts
              </label>
              <UiField
                component={ToggleField}
                name="settings.toc.group_chapters_in_parts"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper hidden>
              <label htmlFor="settings.toc.order_parts_by">
                Order parts by
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_parts_by"
                options={[{ label: 'A-Z', value: 'a-z', selected: true }]}
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.order_chapters_by">
                Order chapters by
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.order_chapters_by"
                options={[
                  { label: 'Manual order', value: 'manual', selected: true },
                  { label: 'A > Z', value: 'alphabetical' },
                  { label: 'Chapter Number', value: 'number' },
                  { label: 'Date Created', value: 'created' },
                  { label: 'Date Updated', value: 'updated' },
                ]}
                readonly={editMode}
                value="number"
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.display_headings">
                Display headings
              </label>
              <UiField
                component={MenuComponent}
                name="settings.toc.display_headings"
                options={[
                  { label: 'Chapter title only', value: 'chapterTitle' },
                  // {
                  //   label: 'Chapter title and main section headings',
                  //   value: 'chapterTitleMainSections',
                  // },
                ]}
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <div>
              <strong>Display chapter metadata</strong>
            </div>
            <InputWrapper>
              <label htmlFor="settings.toc.author">Author(s)</label>
              <UiField
                component={ToggleField}
                name="settings.toc.author"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_created">Date created</label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_created"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.date_updated">Date updated</label>
              <UiField
                component={ToggleField}
                name="settings.toc.date_updated"
                readonly={editMode}
              />
            </InputWrapper>
          </Column>
          <Column>
            <InputWrapper>
              <label htmlFor="settings.toc.subtitle">Subtitle</label>
              <UiField
                component={ToggleField}
                name="settings.toc.subtitle"
                readonly={editMode}
              />
            </InputWrapper>
            <InputWrapper>
              <label htmlFor="settings.toc.alt_title">Alternative title</label>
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
      chapterIndependently:
        (values || {}).settings.chapterIndependently || false,
      multiplePublishedVersions:
        (values || {}).settings.multiplePublishedVersions || false,
      publishPdfDownload: (values || {}).settings.publishPdfDownload || false,
      completeBook: (values || {}).settings.completeBook || false,
      eachChapter: (values || {}).settings.eachChapter || false,
      requireApprovalPreview:
        (values || {}).settings.requireApprovalPreview || false,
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
