import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as yup from 'yup'
import { v4 as uuid } from 'uuid'

import { grid, th, fadeIn } from '@pubsweet/ui-toolkit'

import { Button } from '../../components/common'
import FormSection from '../../components/common/FormSection'
import DateFields from '../../components/DateFields'
import {
  SelectComponent as Select,
  RadioComponent as Radio,
  TextFieldComponent as UITextField,
} from '../../components/FormElements/FormikElements'

// #region styled
const Wrapper = styled.div`
  margin: 0 auto;
  max-width: 800px;

  > form > div:not(:last-child) {
    margin-bottom: ${grid(2)};
  }
`

const TextField = styled(UITextField)`
  margin-bottom: 0;
`

const Error = styled.div.attrs(props => ({ role: 'alert' }))`
  animation: ${fadeIn} 0.2s;
  color: ${th('colorError')};
  font-size: ${th('fontSizeBaseSmall')};
  line-height: ${th('lineHeightBaseSmall')};
  margin-top: 4px;
  text-align: left;
`

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: end;
`
// #endregion styled

// #region options
const submissionTypeOptions = [
  {
    label: 'Whole book',
    value: 'wholeBook',
  },
  {
    label: 'Individual chapters',
    value: 'individualChapters',
  },
]

const conversionWorkflowOptions = [
  {
    label: 'Word',
    value: 'word',
  },
  {
    label: 'PDF',
    value: 'pdf',
  },
  {
    label: 'XML',
    value: 'xml',
  },
]

const fundedContentTypeOptions = [
  {
    label: 'Author manuscript',
    value: 'authorManuscript',
  },
  {
    label: 'Published PDF',
    value: 'publishedPDF',
  },
  {
    label: 'Prepublication draft',
    value: 'prepublicationdraft',
  },
]

const bookDateFormatOptions = [
  { label: 'Year (YYYY)', value: 'YYYY' },
  { label: 'Year range (YYYY-YYYY)', value: 'YYYY-YYYY' },
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]

const chapterDateFormatOptions = [
  { label: 'Month/Year (MM/YYYY)', value: 'MM/YYYY' },
  { label: 'Day/Month/Year (DD/MM/YYYY)', value: 'DD/MM/YYYY' },
]
// #endregion options

// #region form-setup
const initialFormValues = {
  bookDateFormat: null,
  chapterDateFormat: null,
  collection: null,
  conversionWorkflow: null,
  publicationDate: '',
  publisherLocation: '',
  publisherName: '',
  submissionType: null,
  title: '',
}

// const initialFormValues = {
//   bookDateFormat: 'YYYY',
//   chapterDateFormat: 'MM/YYYY',
//   collection: null,
//   conversionWorkflow: 'word',
//   publicationDate: new Date(),
//   publisherLocation: 'Antarctica',
//   publisherName: 'Me',
//   submissionType: 'individualChapters',
//   title: 'My book',
// }

const validations = yup.object().shape({
  bookDateFormat: yup
    .string()
    .nullable()
    .required('Book publication date format is required'),
  chapterDateFormat: yup
    .string()
    .nullable()
    .test(
      'chapter date format',
      'Chapter publication date format is required',
      function testChapterDateFormat(val) {
        if (this.parent.submissionType !== 'individualChapters') return true
        return !!val
      },
    ),
  // collection: null,
  conversionWorkflow: yup
    .string()
    .nullable()
    .required('Conversion workflow is required'),
  publicationDate: yup.string().required('Publication date is required'),
  publisherLocation: yup.string().required('Publisher location is required'),
  publisherName: yup.string().required('Publisher name is required'),
  submissionType: yup
    .string()
    .nullable()
    .required('Submission type is required'),
  title: yup.string().required('Title is required'),
})
// #endregion form-setup

const StepOne = props => {
  const {
    className,

    acceptedWorkflows,
    collectionOptions,
    onSubmit,
    showFundedContentType,
  } = props

  const initialSubmissionTypeOptions = submissionTypeOptions.map(option => ({
    ...option,
    disabled: false,
  }))

  const workflowOptions = conversionWorkflowOptions.map(option => ({
    ...option,
    disabled: !acceptedWorkflows.includes(option.value),
  }))

  const [typeOptions, setTypeOptions] = useState(initialSubmissionTypeOptions)
  const [submissionTypeKey, setSubmissionTypeKey] = useState(uuid())

  return (
    <Wrapper className={className}>
      <Formik
        initialValues={initialFormValues}
        onSubmit={onSubmit}
        validationSchema={validations}
      >
        {formProps => {
          const { setFieldValue, values } = formProps

          const handleWorkflowChange = v => {
            if (v === 'word') {
              setTypeOptions(
                typeOptions.map(option => {
                  const newOption = { ...option }

                  if (option.value === 'individualChapters') {
                    newOption.disabled = false
                  } else {
                    newOption.disabled = true
                  }

                  return newOption
                }),
              )

              setFieldValue('submissionType', 'individualChapters')
              /** HACK to bypass pubsweet radio group not being a controlled component */
              setSubmissionTypeKey(uuid())
            } else {
              setTypeOptions(initialSubmissionTypeOptions)
            }
          }

          const handleFundedContentTypeChange = option => {
            if (
              option &&
              ['prepublicationdraft', 'publishedPDF'].includes(option.value)
            ) {
              setTypeOptions(
                typeOptions.map(o => {
                  const newOption = { ...o }

                  if (o.value === 'wholeBook') {
                    newOption.disabled = false
                  } else {
                    newOption.disabled = true
                  }

                  return newOption
                }),
              )

              setFieldValue('submissionType', 'wholeBook')
              setSubmissionTypeKey(uuid())
            } else {
              setTypeOptions(initialSubmissionTypeOptions)
            }
          }

          return (
            <Form noValidate>
              <FormSection gutterSize={3} label="Content Submission">
                <Radio
                  field={{ name: 'submissionType' }}
                  form={formProps}
                  key={submissionTypeKey}
                  label="Submission type"
                  options={typeOptions}
                  required
                  value={values.submissionType}
                />

                <Radio
                  field={{ name: 'conversionWorkflow' }}
                  form={formProps}
                  label="Conversion workflow"
                  onChange={handleWorkflowChange}
                  options={workflowOptions}
                  required
                  value={values.conversionWorkflow}
                />

                <Select
                  field={{ name: 'collection', value: values.collection }}
                  form={formProps}
                  isClearable
                  label="Collection"
                  options={collectionOptions}
                />

                {showFundedContentType && (
                  <Select
                    field={{
                      name: 'fundedContentType',
                      value: values.fundedContentType,
                    }}
                    form={formProps}
                    isClearable
                    label="Funded content type"
                    onChange={handleFundedContentTypeChange}
                    options={fundedContentTypeOptions}
                  />
                )}
              </FormSection>

              <FormSection label="Title Information">
                <TextField
                  field={{ name: 'title', value: values.title }}
                  form={formProps}
                  label="Book title"
                  required
                />

                <TextField
                  field={{ name: 'publisherName', value: values.publisherName }}
                  form={formProps}
                  label="Publisher name"
                  required
                />

                <TextField
                  field={{
                    name: 'publisherLocation',
                    value: values.publisherLocation,
                  }}
                  form={formProps}
                  label="Publisher location"
                  required
                />

                <Select
                  field={{
                    name: 'bookDateFormat',
                    value: values.bookDateFormat,
                  }}
                  form={formProps}
                  isClearable
                  label="Book publication date format"
                  options={bookDateFormatOptions}
                  required
                />

                {values.bookDateFormat && (
                  <div>
                    <Field
                      component={DateFields}
                      format={values.bookDateFormat}
                      label="Book publication date"
                      name="publicationDate"
                      separator="/"
                    />

                    <ErrorMessage component={Error} name="publicationDate" />
                  </div>
                )}

                {values.submissionType === 'individualChapters' && (
                  <Select
                    field={{
                      name: 'chapterDateFormat',
                      value: values.chapterDateFormat,
                    }}
                    form={formProps}
                    isClearable
                    label="Chapter publication date format"
                    options={chapterDateFormatOptions}
                    required
                  />
                )}
              </FormSection>

              <ButtonWrapper>
                <Button status="primary" type="submit">
                  Next
                </Button>
              </ButtonWrapper>
            </Form>
          )
        }}
      </Formik>
    </Wrapper>
  )
}

StepOne.propTypes = {
  acceptedWorkflows: PropTypes.arrayOf(PropTypes.oneOf(['pdf', 'xml', 'word']))
    .isRequired,
  collectionOptions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onSubmit: PropTypes.func.isRequired,
  showFundedContentType: PropTypes.bool.isRequired,
}

StepOne.defaultProps = {}

export default StepOne
