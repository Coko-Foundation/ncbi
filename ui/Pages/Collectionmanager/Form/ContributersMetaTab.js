/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle } from 'react'
import { withFormik, Form } from 'formik'
import { isEmpty } from 'lodash'

import styled from 'styled-components'
import { Accordion, Button } from '../../../components'
import ContributorsContainer from './Contributors/ContributorsContainer'

const Root = styled.div`
  padding: 16px;
  width: 100%;
`

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  editMode,
  values,
  dateformat,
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

  const emptyRow = {
    __typename: '',
    givenName: '',
    id: '',
    role: '',
    surname: '',
  }

  return (
    <Root>
      <strong>Contributors</strong>
      <Form onSubmit={handleSubmit}>
        <Accordion
          headerRightComponent={
            <Button
              icon="plus"
              onClick={e => {
                e.stopPropagation()
                values.metadata.editor.push(emptyRow)
                setFieldValue('metadata.editor', values.metadata.editor)
              }}
              status="primary"
            >
              Add
            </Button>
          }
          label="Series Editors"
          startExpanded
        >
          <ContributorsContainer
            columns={[
              { label: 'Surname', key: 'surname', placeholder: 'Surname' },
              {
                label: 'Given name',
                key: 'givenName',
                placeholder: 'Given name',
              },
              { label: 'Role', key: 'role', placeholder: 'Role' },
            ]}
            contributors={values.metadata.editor}
            name="metadata.editor"
          />
        </Accordion>
        <Accordion
          headerRightComponent={
            <Button
              icon="plus"
              onClick={e => {
                e.stopPropagation()

                values.metadata.author.push({ givenName: '' })
                setFieldValue('metadata.author', values.metadata.author)
              }}
              status="primary"
            >
              Add
            </Button>
          }
          label="Collabrative Authors"
          startExpanded
        >
          <ContributorsContainer
            columns={[
              {
                label: 'Author name',
                key: 'givenName',
                placeholder: 'Author name',
              },
            ]}
            contributors={values.metadata.author}
            name="metadata.author"
          />
        </Accordion>
      </Form>
    </Root>
  )
}

const InformationCollectionMeta = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => {
    return {
      metadata: {
        author: values.metadata.author || [],
        editor: values.metadata.editor || [],
      },
    }
  },
  validate: (values, ...props) => {
    const errors = {}

    return errors
  },
})(Basic)

export default InformationCollectionMeta
