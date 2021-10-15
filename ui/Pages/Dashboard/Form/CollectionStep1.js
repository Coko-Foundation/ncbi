/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useImperativeHandle, useContext, useMemo } from 'react'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { ErrorText } from '@pubsweet/ui'
import styled, { css } from 'styled-components'
import { isEmpty, omit } from 'lodash'
import {
  TextFieldComponent,
  ColumnWraper,
  Column as ColumnDefault,
  Editor,
  DateFields,
  SelectComponent,
} from '../../../components'
import ConstantsContext from '../../../../app/constantsContext'

const Wrapper = styled.div`
  display: flex;
  flex-direction: ${props => (props.inline ? 'row' : 'column')};
  justify-content: start;
  margin-bottom: 8px;

  ${props =>
    props.inline &&
    css`
      justify-content: space-between;
    `};
  width: 100%;
`

const Label = styled.label`
  font-weight: ${props => (props.strong ? '600' : '400')};
  line-height: 16px;
  margin-bottom: 4px;
`

const Column = styled(ColumnDefault)`
  > div:not(:last-child) {
    margin-bottom: 8px;
  }
`

const Basic = ({
  setValidationAction,
  submitForm,
  handleSubmit,
  errors,
  editForm,
  editMode,
  values,
  validateForm,
  setFieldValue,
  formikFormRef,
  organization,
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

  const MemorizedWaxTitle = useMemo(
    () => (
      <Editor
        inline
        onChange={data => {
          setFieldValue('title', data)
        }}
        value={values.name}
      />
    ),
    [],
  )

  const { s } = useContext(ConstantsContext)

  const optionsCollectionTypes = [
    {
      label: 'Funded Collection',
      value: 'funded',
      isDisabled: !organization?.settings.collections.funded,
    },
    {
      label: 'Book Series Collection',
      value: 'bookSeries',
      isDisabled: !organization?.settings.collections.bookSeries,
    },
  ]

  return (
    <div>
      <Form onSubmit={handleSubmit}>
        <ColumnWraper>
          <Column grow={0}>
            <Field
              component={itemProps => (
                <SelectComponent
                  menuPortalTarget={document.body}
                  {...itemProps}
                />
              )}
              disabled={false}
              label={`${s('form.collectionType')}`}
              name="settings.collectionType"
              options={optionsCollectionTypes}
            />

            <Wrapper>
              <Label>{`${s('form.title')}*`}</Label>
              {MemorizedWaxTitle}
              <ErrorMessage component={ErrorText} name="title" />
            </Wrapper>

            <Field
              component={TextFieldComponent}
              label={s('form.publisherLocation')}
              name="metadata.pub_loc"
              readonly={editMode}
            />

            <ErrorMessage component={ErrorText} name="metadata.pub_loc" />
          </Column>

          <Column grow={0}>
            <Field
              component={TextFieldComponent}
              label={s('form.publisherName')}
              name="metadata.pub_name"
              readonly={editMode}
            />

            <ErrorMessage component={ErrorText} name="metadata.pub_name" />

            <Field
              component={DateFields}
              format="YYYY-YYYY"
              label={s('form.publisherDate')}
              name="metadata.pub_date"
              readonly={editMode}
            />

            <ErrorMessage component={ErrorText} name="metadata.pub_date" />
          </Column>
        </ColumnWraper>
      </Form>
    </div>
  )
}

const FormCollection = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: ({ values, organization }) => {
    let selectedCollType = null

    if (organization?.settings.collections.bookSeries)
      selectedCollType = 'bookSeries'
    if (organization?.settings.collections.funded) selectedCollType = 'funded'

    return {
      title: (values || {}).title || '',
      settings: {
        collectionType: selectedCollType,
      },
      metadata: {
        pub_name: '',
        pub_loc: '',
        pub_date: '',
      },
    }
  },

  validate: values => {
    const errors = { settings: {} }
    if (!values.title) errors.title = 'Title is required'
    if (!values.settings.collectionType)
      errors.settings.collectionType = 'Collection type is required'

    if (
      isEmpty(errors.metadata) &&
      isEmpty(errors.settings) &&
      isEmpty(omit(errors, ['settings', 'metadata']))
    ) {
      return {}
    }

    return errors
  },
})(Basic)

export default FormCollection
