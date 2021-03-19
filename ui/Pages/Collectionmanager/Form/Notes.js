/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useEffect, useImperativeHandle } from 'react'
import { withFormik, Form, Field, FieldArray } from 'formik'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import {
  Column,
  ColumnWraper,
  TextFieldComponent,
  SelectComponent,
  Button,
  Line,
  DeleteIcon,
  MemorizedWax,
} from '../../../components'

const Root = styled.div`
  padding: 16px;
  width: 100%;
`

const Right = styled.div`
  align-self: right;
  display: flex;
  justify-content: end;
  margin: 8px;
  width: 100%;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin-bottom: 16px;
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
  setcollectionData,
}) => {
  useEffect(() => {
    setcollectionData(values)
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
      <Form onSubmit={handleSubmit}>
        <SectionTitle>Notes</SectionTitle>

        <FieldArray
          key="contributors-header"
          name="notes"
          render={arrayHelpers => {
            return (
              <div>
                {values.metadata.notes && values.metadata.notes.length > 0
                  ? values.metadata.notes.map((note, index) => (
                      // eslint-disable-next-line react/no-array-index-key
                      <ColumnWraper key={`note${index}`}>
                        <Column grow={0}>
                          <Field
                            component={SelectComponent}
                            name={`metadata.notes[${index}].note_type`}
                            options={[
                              { label: 'Author notes', value: 'Author notes' },
                              { label: 'Disclaimer', value: 'Disclaimer' },
                              { label: 'None', value: 'None' },
                            ]}
                            placeholder="Select type..."
                          />
                          <Field
                            component={TextFieldComponent}
                            label="Title"
                            name={`metadata.notes[${index}].note_title`}
                            readonly={editMode}
                          />

                          <MemorizedWax
                            name={`metadata.notes[${index}].note`}
                            setFieldValue={setFieldValue}
                            value={values.metadata.notes[index].note}
                          />
                          <Right>
                            <DeleteIcon
                              color="#fff"
                              onClick={() => {
                                arrayHelpers.remove(index)
                              }}
                            >
                              trash
                            </DeleteIcon>
                          </Right>
                          <Line />
                        </Column>
                      </ColumnWraper>
                    ))
                  : ''}
              </div>
            )
          }}
        />

        <Button
          icon="plus"
          onClick={() => {
            values.metadata.notes.push({ note: '' })
            setFieldValue('metadata.notes', values.metadata.notes)
          }}
          status="primary"
        >
          Add
        </Button>
      </Form>
    </Root>
  )
}

const Notes = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values }) => values,

  validate: (values, ...props) => {
    const errors = {}

    return errors
  },
})(Basic)

export default Notes
