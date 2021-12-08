import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import merge from 'lodash/merge'
import { Formik, Form, FieldArray } from 'formik'
import * as yup from 'yup'
import moment from 'moment'

import { grid } from '@pubsweet/ui-toolkit'

import {
  EditorComponent as Editor,
  SelectComponent as Select,
  TextFieldComponent as UITextField,
  ToggleComponent as UIToggle,
  DateInputComponent as DateInput,
  Error,
} from '../../../components/FormElements/FormikElements'
import Button from '../../../components/common/Button'
import FormSection from '../../../components/common/FormSection'
import CoverComponent from '../../../components/CoverComponent'
import ConstantsContext from '../../../../app/constantsContext'
import ContributorsComponent from './Contributors/ContributorsComponent'
import Note from './Note'

// #region styled
const Wrapper = styled.div`
  margin: 0 auto;
  max-width: 800px;
  padding-bottom: 50px;
  padding-top: 20px;

  > form > div:not(:last-child) {
    margin-bottom: ${grid(2)};
  }
`

const SubSection = styled.div`
  font-weight: bold;
  margin-bottom: ${grid(1)};
`

const TextField = styled(UITextField)`
  margin-bottom: 0;
`

const Toggle = styled(UIToggle)`
  max-width: 500px;
`

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: ${grid(2)};
`
// #endregion styled

// #region form-setup
const coverAcceptedFileTypes =
  '.jpeg,.jpg,.png,.gif,.tif,.tiff,.bmp,.eps,.raw, .cr2,.nef,.orf,.sr2'

const publicationDateTypeOptions = [
  { label: 'Print publication range', value: 'pubr-print' },
  {
    label: 'Electronic publication range',
    value: 'pubr-electronic',
  },
]

const sourceTypeOptions = [
  { label: 'Report', value: 'report' },
  { label: 'Book', value: 'book' },
  { label: 'Database', value: 'database' },
  { label: 'Documentation', value: 'documentation' },
]

const licenseTypeOptions = [
  { label: 'CC BY', value: 'by' },
  { label: 'CC BY-NC', value: 'by-nc' },
  { label: 'CC BY-NC-ND', value: 'by-nc-nd' },
  { label: 'CC BY-NC-SA', value: 'by-nc-sa' },
  { label: 'CC BY-ND', value: 'by-nd' },
  { label: 'CC BY-SA', value: 'by-sa' },
  { label: 'Public domain (CC0 1.0)', value: 'public-domain' },
  { label: 'Other', value: 'other' },
]

const emptyEditorRow = {
  givenName: '',
  surname: '',
  role: '',
}

const emptyAuthorRow = {
  givenName: '',
}

const defaultInitialValues = {
  abstract: '',
  applyCoverToBooks: false,
  applyPermissions: false,
  applyPublisherToBooks: false,
  authors: [],
  wholeBookSourceType: null,
  chapterProcessedSourceType: null,
  copyrightStatement: '',
  cover: null,
  dateOfPublication: {
    startYear: null,
    endYear: null,
  },
  domain: '',
  editors: [],
  issn: '',
  licenseStatement: '',
  licenseType: null,
  notes: [],
  openAccessLicense: false,
  publicationDateType: null,
  publisherBookSeriesTitle: '',
  publisherLocation: '',
  publisherName: '',
  sourceType: null,
  title: '',
}

const validations = yup.object().shape({
  title: yup.string().required('Title is required'),
  publisherName: yup.string().required('Publisher name is required'),
  publisherLocation: yup.string().required('Publisher location is required'),
  publicationDateType: yup
    .string()
    .nullable()
    .required('Publication date type is required'),
  dateOfPublication: yup
    .object()
    .shape({
      startYear: yup.string().nullable(),
      endYear: yup.string().nullable(),
    })
    .test(
      'date-required',
      'Date of publication is required',
      function validateDateOfPublication(val) {
        const { startYear, endYear } = val

        let isValid = false

        if (endYear) {
          isValid =
            moment(startYear, 'YYYY', true).isValid() &&
            moment(endYear, 'YYYY', true).isValid()
        } else {
          isValid = moment(startYear, 'YYYY', true).isValid()
        }

        return isValid
      },
    )
    .test(
      'date-range-valid',
      'End year should be the same or later than start year',
      function validateDateOfPublication(val) {
        const { startYear, endYear } = val
        const isValid = endYear ? startYear <= endYear : true
        return isValid
      },
    ),
  chapterProcessedSourceType: yup
    .string()
    .nullable()
    .required('Chapter processed source type is required'),
  wholeBookSourceType: yup
    .string()
    .nullable()
    .required('Whole book source type is required'),
  notes: yup
    .array()
    .of(yup.object())
    .test(
      'notes-required-fields',
      'Please fill out all required fields',
      function validateNotes(val) {
        const missing = val.find(note => !note.type || !note.description)
        if (missing) return false
        return true
      },
    ),
  editors: yup
    .array()
    .of(yup.object())
    .test(
      'editors-test',
      'Please fill out all fields',
      function validateContributors(val) {
        const missing = val.find(
          editor => !editor.givenName || !editor.surname || !editor.role,
        )

        if (missing) return false
        return true
      },
    ),
  authors: yup
    .array()
    .of(yup.object())
    .test(
      'authors-test',
      'Please fill out all fields',
      function validateContributors(val) {
        const missing = val.find(author => !author.givenName)
        if (missing) return false
        return true
      },
    ),
})
// #endregion form-setup

const CollectionMetatadataForm = props => {
  const {
    className,
    coverFilename,
    coverUrl,
    initialFormValues,
    innerRef,
    isFundedCollection,
    isSaving,
    onSubmit,
    showSubmitButton,
    submitButtonLabel,
  } = props

  const { s } = useContext(ConstantsContext)
  const initialValues = merge({}, defaultInitialValues, initialFormValues)
  const readOnly = isSaving

  const NoteEnhanced = noteProps => <Note disabled={readOnly} {...noteProps} />

  return (
    <Wrapper className={className}>
      <Formik
        initialValues={initialValues}
        innerRef={innerRef}
        onSubmit={onSubmit}
        validationSchema={validations}
      >
        {formProps => {
          const { setFieldValue, values, errors } = formProps

          const transformedLicenseTypeOptions = values.openAccessLicense
            ? licenseTypeOptions
            : licenseTypeOptions.map(option => ({
                ...option,
                isDisabled: option.value !== 'other',
              }))

          const handleCoverChange = file => setFieldValue('cover', file)

          const handleOpenAccessChange = val => {
            if (values.licenseType !== 'other') {
              setFieldValue('licenseType', null)
            }
          }

          const handleClickAddAuthor = () => {
            setFieldValue('authors', [...values.authors, emptyAuthorRow])
          }

          const handleClickAddEditor = () => {
            setFieldValue('editors', [...values.editors, emptyEditorRow])
          }

          const handleAddNote = () => {
            const emptyNote = {
              type: null,
              title: null,
              description: '',
            }

            setFieldValue('notes', [...values.notes, emptyNote])
          }

          return (
            <Form noValidate>
              <FormSection label="Title and Publisher information">
                <SubSection>{s('form.cover')}</SubSection>

                <CoverComponent
                  acceptedFileTypes={coverAcceptedFileTypes}
                  disabled={readOnly}
                  imageName={coverFilename}
                  imageUrl={coverUrl}
                  onChange={handleCoverChange}
                  placeholder={s('form.dropCover')}
                />

                <Toggle
                  description={s(
                    'fieldDescriptions.metadataForm.applyCoverToBooks',
                  )}
                  disabled={readOnly}
                  field={{
                    name: 'applyCoverToBooks',
                    value: values.applyCoverToBooks,
                  }}
                  form={formProps}
                  label={s('form.applyCoverToBooks')}
                  locked
                  lockPosition="left"
                />

                <SubSection>{s('form.titleAndIds')}</SubSection>

                <Editor
                  disabled={readOnly}
                  editorType="inline"
                  field={{ name: 'title', value: values.title }}
                  form={formProps}
                  label={s('form.NCBICollectionTitle')}
                  required
                />

                <TextField
                  disabled
                  field={{ name: 'domain', value: values.domain }}
                  form={formProps}
                  label={s('form.pmcDomainName')}
                />

                {!isFundedCollection && (
                  <Editor
                    disabled={readOnly}
                    editorType="inline"
                    field={{
                      name: 'publisherBookSeriesTitle',
                      value: values.publisherBookSeriesTitle,
                    }}
                    form={formProps}
                    label={s('form.publisherBookSeriesTitle')}
                  />
                )}

                <TextField
                  disabled={readOnly}
                  field={{ name: 'issn', value: values.issn }}
                  form={formProps}
                  label={s('form.issn')}
                />

                <Editor
                  disabled={readOnly}
                  editorType="abstract"
                  field={{
                    name: 'abstract',
                    value: values.abstract,
                  }}
                  form={formProps}
                  label={s('form.abstract')}
                />

                <SubSection>{s('form.publisher')}</SubSection>

                <TextField
                  disabled={readOnly}
                  field={{ name: 'publisherName', value: values.publisherName }}
                  form={formProps}
                  label={s('form.publisherName')}
                  required
                />

                <TextField
                  disabled={readOnly}
                  field={{
                    name: 'publisherLocation',
                    value: values.publisherLocation,
                  }}
                  form={formProps}
                  label={s('form.publisherLocation')}
                  required
                />

                <Toggle
                  description={s(
                    'fieldDescriptions.metadataForm.applyPublisherToBooks',
                  )}
                  disabled={readOnly}
                  field={{
                    name: 'applyPublisherToBooks',
                    value: values.applyPublisherToBooks,
                  }}
                  form={formProps}
                  label={s('form.applyPublisherToBooks')}
                  locked
                  lockPosition="left"
                />

                <SubSection>{s('form.publisherDate')}</SubSection>

                <Select
                  disabled={readOnly}
                  field={{
                    name: 'publicationDateType',
                    value: values.publicationDateType,
                  }}
                  form={formProps}
                  label={s('form.type')}
                  options={publicationDateTypeOptions}
                  required
                />

                <DateInput
                  disabled={readOnly}
                  field={{
                    name: 'dateOfPublication',
                    value: values.dateOfPublication,
                  }}
                  form={formProps}
                  isDateRange
                  label={s('form.dateOfPublication')}
                  required
                />

                <SubSection>{s('form.NCBICustomMeta')}</SubSection>

                <TextField
                  disabled
                  field={{
                    name: 'sourceType',
                    value: values.sourceType,
                  }}
                  form={formProps}
                  label={s('form.sourceType')}
                />

                <Select
                  disabled={readOnly}
                  field={{
                    name: 'wholeBookSourceType',
                    value: values.wholeBookSourceType,
                  }}
                  form={formProps}
                  label={s('form.wholeBookSourceType')}
                  options={sourceTypeOptions}
                  required
                />

                <Select
                  disabled={readOnly}
                  field={{
                    name: 'chapterProcessedSourceType',
                    value: values.chapterProcessedSourceType,
                  }}
                  form={formProps}
                  label={s('form.chapterProcessedSourceType')}
                  options={sourceTypeOptions}
                  required
                />
              </FormSection>

              <FormSection label="Contributors">
                <ContributorsComponent
                  columns={[
                    {
                      label: 'Surname',
                      key: 'surname',
                      placeholder: 'Surname',
                    },
                    {
                      label: 'Given name',
                      key: 'givenName',
                      placeholder: 'Given name',
                    },
                    { label: 'Role', key: 'role', placeholder: 'Role' },
                  ]}
                  disabled={readOnly}
                  label="Series editors"
                  name="editors"
                  onClickAdd={handleClickAddEditor}
                  value={values.editors}
                />

                <ContributorsComponent
                  columns={[
                    {
                      label: 'Author name',
                      key: 'givenName',
                      placeholder: 'Author name',
                    },
                  ]}
                  disabled={readOnly}
                  label="Collaborative authors"
                  name="authors"
                  onClickAdd={handleClickAddAuthor}
                  value={values.authors}
                />
              </FormSection>

              <FormSection label="Permissions">
                <Editor
                  disabled={readOnly}
                  editorType="statement"
                  field={{
                    name: 'copyrightStatement',
                    value: values.copyrightStatement,
                  }}
                  form={formProps}
                  label={s('form.copyrightStatement')}
                  name="copyrightStatement"
                />

                <Toggle
                  disabled={readOnly}
                  field={{
                    name: 'openAccessLicense',
                    value: values.openAccessLicense,
                  }}
                  form={formProps}
                  label={s('form.openAccessLicense')}
                  locked
                  lockPosition="left"
                  onClick={handleOpenAccessChange}
                />

                <Select
                  disabled={readOnly}
                  field={{
                    name: 'licenseType',
                    value: values.licenseType,
                  }}
                  form={formProps}
                  label={s('form.licenseType')}
                  options={transformedLicenseTypeOptions}
                />

                <Editor
                  disabled={readOnly}
                  editorType="statement"
                  field={{
                    name: 'licenseStatement',
                    value: values.licenseStatement,
                  }}
                  form={formProps}
                  label={s('form.licenseStatement')}
                  name="licenseStatement"
                />

                <Toggle
                  disabled={readOnly}
                  field={{
                    name: 'applyPermissions',
                    value: values.applyPermissions,
                  }}
                  form={formProps}
                  label={s('form.applyToPDFBooksCollection')}
                  locked
                  lockPosition="left"
                />
              </FormSection>

              <FormSection label="notes">
                {errors.notes && <Error>{errors.notes}</Error>}

                <FieldArray
                  component={NoteEnhanced}
                  form={formProps}
                  name="notes"
                  readOnly={readOnly}
                />

                <Button
                  disabled={readOnly}
                  icon="plus"
                  onClick={handleAddNote}
                  status="primary"
                >
                  {values.notes?.length === 0
                    ? s('form.addNote')
                    : s('form.addAnotherNote')}
                </Button>
              </FormSection>

              {showSubmitButton && (
                <ButtonWrapper>
                  <Button
                    disabled={isSaving}
                    loading={isSaving}
                    status="primary"
                    type="submit"
                  >
                    {submitButtonLabel}
                  </Button>
                </ButtonWrapper>
              )}
            </Form>
          )
        }}
      </Formik>
    </Wrapper>
  )
}

CollectionMetatadataForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  coverFilename: PropTypes.string,
  coverUrl: PropTypes.string,
  /* eslint-disable-next-line react/forbid-prop-types */
  initialFormValues: PropTypes.object,
  isFundedCollection: PropTypes.bool,
  isSaving: PropTypes.bool,
  showSubmitButton: PropTypes.bool,
  submitButtonLabel: PropTypes.string,
}

CollectionMetatadataForm.defaultProps = {
  coverFilename: null,
  coverUrl: null,
  initialFormValues: {},
  isFundedCollection: false,
  isSaving: false,
  showSubmitButton: false,
  submitButtonLabel: 'Submit',
}

export default CollectionMetatadataForm
