/* eslint-disable react/prop-types */
/* stylelint-disable no-descending-specificity */

import React from 'react'
import styled from 'styled-components'
import { Formik, Form } from 'formik'
import * as yup from 'yup'

import { grid } from '@pubsweet/ui-toolkit'

import {
  SelectComponent as Select,
  // NumberInputComponent as NumberInput,
} from '../../../../../components/FormElements/FormikElements'

// #region styled

const Wrapper = styled.div`
  margin: 0 auto;
  max-width: 800px;
  padding-bottom: 50px;
  padding-top: 25px;

  > form > div:not(:last-child) {
    margin-bottom: ${grid(2)};
  }
`

const divStyle = {
  paddingBottom: '25px',
}

// #endregion styled

const validations = yup.object().shape({
  workflow: yup.string().required('Workflow is required'),
  versionNumber: yup.string().required('Version is required'),
  fundedContentType: yup.string().required('Version Name is required'),
})

const BookVersionForm = props => {
  const { fundedContentType, workflow, innerRef } = props

  const initialValues = {
    workflow: workflow || '',
    fundedContentType: fundedContentType || '',
    // versionNumber: versionNumber || '',
  }

  return (
    <Wrapper>
      <Formik
        initialValues={initialValues}
        innerRef={innerRef}
        validationSchema={validations}
      >
        {formProps => {
          // eslint-disable-next-line no-unused-vars
          const { setFieldValue, values } = formProps
          // eslint-disable-next-line no-shadow
          const { workflow, fundedContentType } = values

          // #region options
          const workFlowsOptions = [
            {
              label: 'PDF',
              value: 'pdf',
              isDisabled: false,
            },
            {
              label: 'XML',
              value: 'xml',
              isDisabled: false,
            },
          ]

          const fundedContentTypeOptions = [
            {
              label: 'Author manuscript',
              value: 'authorManuscript',
              isDisabled: false,
            },
            {
              label: 'Prepublication draft',
              value: 'prepublicationDraft',
              isDisabled: false,
            },
            {
              label: 'Published PDF',
              value: 'publishedPdf',
              isDisabled: false,
            },
            {
              label: 'Final full text',
              value: 'finalFullText',
              isDisabled: false,
            },
          ]

          return (
            <Form>
              <div style={divStyle}>
                <Select
                  field={{ name: 'workflow', value: workflow }}
                  form={formProps}
                  label="Conversion workflow"
                  options={workFlowsOptions}
                  required
                />
              </div>
              <div style={divStyle}>
                <Select
                  field={{
                    name: 'fundedContentType',
                    value: fundedContentType,
                  }}
                  form={formProps}
                  label="Version name"
                  options={fundedContentTypeOptions}
                  required
                />
              </div>
              {/* <div style={divStyle}>
                <NumberInput
                  display="inline-grid"
                  field={{
                    name: 'versionNumber',
                    value: versionNumber,
                  }}
                  form={formProps}
                  label="Version number"
                />
              </div> */}
            </Form>
          )
        }}
      </Formik>
    </Wrapper>
  )
}

export default BookVersionForm
