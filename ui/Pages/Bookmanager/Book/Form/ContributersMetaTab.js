/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useEffect } from 'react'
import { withFormik, Form } from 'formik'
import { isEmpty, cloneDeep } from 'lodash'

import styled from 'styled-components'
import { Accordion, Button } from '../../../../components'
import ContributorsContainer from '../../../Collectionmanager/Form/Contributors/ContributorsContainer'

const Root = styled.div`
  padding: 16px;
`

const Basic = ({
  submitForm,
  handleSubmit,
  values,
  validateForm,
  formikFormRef,
  setFieldValue,
  setBookData,
}) => {
  const emptyEditorRow = {
    __typename: '',
    givenName: '',
    suffix: '',
    degrees: '',
    affiliation: '',
    email: '',
    id: '',
    role: '',
    surname: '',
  }

  const contributorColumns = [
    { label: 'Surname', key: 'surname', placeholder: 'Surname' },
    {
      label: 'Given name',
      key: 'givenName',
      placeholder: 'Given name',
    },
    {
      label: 'Suffix',
      key: 'suffix',
      placeholder: 'Suffix',
    },
    {
      label: 'Degrees',
      key: 'degrees',
      placeholder: 'Degrees',
    },
    {
      label: 'Affiliation',
      key: 'affiliation',
      placeholder: 'Affiliation',
    },
    { label: 'Role', key: 'role', placeholder: 'Role' },
    { label: 'Email', key: 'email', placeholder: 'Email' },
  ]

  useEffect(() => {
    setBookData(values)
  }, [values])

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
                const editorstemp = cloneDeep(values.metadata.editor)
                editorstemp.push(emptyEditorRow)
                setFieldValue('metadata.editor', editorstemp)
              }}
              status="primary"
            >
              Add
            </Button>
          }
          label="Editors"
          startExpanded
        >
          <ContributorsContainer
            columns={contributorColumns}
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
                const editorstemp = cloneDeep(values.metadata.author)
                editorstemp.push(emptyEditorRow)
                setFieldValue('metadata.author', editorstemp)
              }}
              status="primary"
            >
              Add
            </Button>
          }
          label="Authors"
          startExpanded
        >
          <ContributorsContainer
            columns={contributorColumns}
            contributors={values.metadata.author}
            name="metadata.author"
          />
        </Accordion>
      </Form>
    </Root>
  )
}

const ContributersMetaTab = withFormik({
  handleSubmit: ({ setSubmitting }) => setSubmitting && setSubmitting(false),
  mapPropsToValues: ({ values }) => values,
  validate: () => ({}),
})(Basic)

export default ContributersMetaTab
