/* eslint-disable jsx-a11y/label-has-associated-control */
import React, { useImperativeHandle, useMemo } from 'react'
import PropTypes from 'prop-types'
import { ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import {
  TextFieldComponent,
  Editor,
  Button,
} from '../../../../../../components'

const Block = styled.div`
  display: block;
`

const AlignStart = styled.div`
  flex-basis: 100%;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const AlignEnd = styled.div`
  align-self: flex-end;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const Inline = styled.div`
  display: flex;
  flex-direction: row;
`

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  values,
  validateForm,
  formikFormRef,
  setFieldValue,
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

  const MemorizedWaxDescription = useMemo(
    () => (
      <Editor
        onChange={data => {
          setFieldValue('description', data)
        }}
        value={values.description}
      />
    ),
    [],
  )

  return (
    <Form onSubmit={handleSubmit}>
      <Field component={TextFieldComponent} label="Title" name="title" />
      <Block>
        <label htmlFor="description">Description</label>
        {MemorizedWaxDescription}
        <Inline>
          <AlignStart>
            <ErrorMessage component={ErrorText} name="description" />
          </AlignStart>
          <AlignEnd>
            <Button
              icon="paperclip"
              onClick={() => {
                // TODO: attach file here
              }}
              outline
            />
          </AlignEnd>
        </Inline>
      </Block>
    </Form>
  )
}

const FormIssue = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: values => ({
    title: values.title || '',
    description: values.description || '',
  }),

  validate: values => {
    const errors = {}

    if (!values.title) {
      errors.title = 'Title is required'
    }

    if (!values.description) {
      errors.description = 'Description is required'
    }

    return errors
  },
})(Basic)

Basic.propTypes = {
  submitForm: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  values: PropTypes.arrayOf(PropTypes.object),
  errors: PropTypes.arrayOf(PropTypes.object),
  validateForm: PropTypes.func,
  formikFormRef: PropTypes.element.isRequired,
  setFieldValue: PropTypes.func,
}

Basic.defaultProps = {
  values: [],
  errors: [],
  validateForm: null,
  setFieldValue: null,
}

export default FormIssue
