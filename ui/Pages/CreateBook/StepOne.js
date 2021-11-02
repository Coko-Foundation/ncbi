import React, { useContext, useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Formik, Form } from 'formik'
import * as yup from 'yup'
import { v4 as uuid } from 'uuid'

import { grid } from '@pubsweet/ui-toolkit'

import { Button } from '../../components/common'
import FormSection from '../../components/common/FormSection'
import {
  SelectComponent as Select,
  RadioComponent as Radio,
  TextFieldComponent as UITextField,
} from '../../components/FormElements/FormikElements'
import ConstantsContext from '../../../app/constantsContext'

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
// #endregion options

// #region form-setup
const validations = yup.object().shape({
  // collection: null,
  // contentType: null
  conversionWorkflow: yup
    .string()
    .nullable()
    .required('Conversion workflow is required'),
  publisher: yup.string().nullable().required('Publisher is required'),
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
    organizationId,
    publisherOptions,
    showFundedContentType,
  } = props

  const { s } = useContext(ConstantsContext)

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

  const initialFormValues = {
    collection: null,
    contentType: null,
    conversionWorkflow: null,
    publisher:
      (publisherOptions.length === 1 && publisherOptions[0].value) ||
      publisherOptions.find(option => option.value === organizationId)?.value ||
      null,
    submissionType: null,
    title: '',
  }

  // const initialFormValues = {
  //   collection: null,
  //   contentType: null,
  //   conversionWorkflow: 'word',
  //   publisher:
  //     (publisherOptions.length === 1 && publisherOptions[0].value) ||
  //     publisherOptions.find(option => option.value === organizationId)?.value ||
  //     publisherOptions[0].value,
  //   submissionType: 'wholeBook',
  //   title: 'My book',
  // }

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
                <TextField
                  field={{ name: 'title', value: values.title }}
                  form={formProps}
                  label="Book title"
                  required
                />

                <Select
                  field={{ name: 'publisher', value: values.publisher }}
                  form={formProps}
                  isClearable={false}
                  isSearchable
                  label="Publisher"
                  options={publisherOptions}
                  required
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
                    description={s(
                      'fieldDescriptions.bookSettingsForm.contentType',
                    )}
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

                <Radio
                  description={s(
                    'fieldDescriptions.bookSettingsForm.conversionWorkflow',
                  )}
                  field={{ name: 'conversionWorkflow' }}
                  form={formProps}
                  label="Conversion workflow"
                  onChange={handleWorkflowChange}
                  options={workflowOptions}
                  required
                  value={values.conversionWorkflow}
                />

                <Radio
                  description={s(
                    'fieldDescriptions.bookSettingsForm.submissionType',
                  )}
                  field={{ name: 'submissionType' }}
                  form={formProps}
                  key={submissionTypeKey}
                  label="Submission type"
                  options={typeOptions}
                  required
                  value={values.submissionType}
                />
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
      label: PropTypes.string,
      value: PropTypes.string,
    }),
  ).isRequired,
  onSubmit: PropTypes.func.isRequired,
  organizationId: PropTypes.string.isRequired,
  publisherOptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      value: PropTypes.string,
    }),
  ).isRequired,
  showFundedContentType: PropTypes.bool.isRequired,
}

StepOne.defaultProps = {}

export default StepOne
