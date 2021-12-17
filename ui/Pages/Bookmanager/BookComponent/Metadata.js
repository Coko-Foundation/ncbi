import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import merge from 'lodash/merge'
import { Formik, Form } from 'formik'
import * as yup from 'yup'
import { v4 as uuid } from 'uuid'
import { grid } from '@pubsweet/ui-toolkit'

import {
  TextFieldComponent as UITextField,
  DateInputComponent as DateInput,
} from '../../../components/FormElements/FormikElements'
import Button from '../../../components/common/Button'
import FormSection from '../../../components/common/FormSection'
import ConstantsContext from '../../../../app/constantsContext'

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

const TextField = styled(UITextField)`
  margin-bottom: 0;
`

const Collaborator = styled.span`
  font-style: italic;
`

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: ${grid(2)};
`

// #endregion styled

// #region form-setup

const defaultInitialValues = {
  title: '',
  subTitle: '',
  altTitle: '',
  label: '',
  chapterId: '',
  bcmsId: '',
  language: '',
  dateOfPublication: {
    day: '',
    month: '',
    year: '',
  },
  dateCreated: {
    day: '',
    month: '',
    year: '',
  },
  dateUpdated: {
    day: '',
    month: '',
    year: '',
  },
  dateRevised: {
    day: '',
    month: '',
    year: '',
  },
  authors: [],
  collaborativeAuthors: [],
  editors: [],
}

const validations = yup.object().shape({})
// #endregion form-setup

const BookComponentMetatadataForm = props => {
  const {
    className,
    initialFormValues,
    submitButtonLabel,
    showSubmitButton,
    onSubmit,
    innerRef,
  } = props

  const { s } = useContext(ConstantsContext)
  const initialValues = merge({}, defaultInitialValues, initialFormValues)

  const noContributors =
    initialValues.authors?.length === 0 &&
    initialValues.editors?.length === 0 &&
    initialValues.collaborativeAuthors?.length === 0

  return (
    <Wrapper className={className}>
      <Formik
        initialValues={initialValues}
        innerRef={innerRef}
        onSubmit={onSubmit}
        validationSchema={validations}
      >
        {formProps => {
          const { values } = formProps

          return (
            <Form noValidate>
              <FormSection label="Title Information">
                <TextField
                  disabled
                  field={{ name: 'title', value: values.title }}
                  form={formProps}
                  label={s('form.title')}
                />

                <TextField
                  disabled
                  field={{ name: 'subTitle', value: values.subTitle }}
                  form={formProps}
                  label={s('book.subtitle')}
                />

                <TextField
                  disabled
                  field={{ name: 'altTitle', value: values.altTitle }}
                  form={formProps}
                  label={s('book.altTitle')}
                />

                <TextField
                  disabled
                  field={{ name: 'label', value: values.label }}
                  form={formProps}
                  label={s('book.label')}
                />

                <TextField
                  disabled
                  field={{ name: 'chapterId', value: values.chapterId }}
                  form={formProps}
                  label={s('book.chapterId')}
                />

                <TextField
                  disabled
                  field={{ name: 'bcmsId', value: values.bcmsId }}
                  form={formProps}
                  label={s('form.BCMSID')}
                />

                <TextField
                  disabled
                  field={{ name: 'language', value: values.language }}
                  form={formProps}
                  label={s('form.language')}
                />

                <DateInput
                  disabled
                  field={{
                    name: 'dateOfPublication',
                    value: values.dateOfPublication,
                  }}
                  form={formProps}
                  label={s('form.dateOfPublication')}
                />
              </FormSection>

              <FormSection label="Publication history">
                <DateInput
                  disabled
                  field={{
                    name: 'dateCreated',
                    value: values.dateCreated,
                  }}
                  form={formProps}
                  label={s('form.dateCreated')}
                />

                <DateInput
                  disabled
                  field={{
                    name: 'dateUpdated',
                    value: values.dateUpdated,
                  }}
                  form={formProps}
                  label={s('form.dateUpdated')}
                />

                <DateInput
                  disabled
                  field={{
                    name: 'dateRevised',
                    value: values.dateRevised,
                  }}
                  form={formProps}
                  label={s('form.dateRevised')}
                />
              </FormSection>

              <FormSection label="Contributors">
                {noContributors && 'No contributors'}
                {values.authors.map((author, index) => {
                  return (
                    <div key={uuid()}>
                      <Collaborator>Author {index + 1} </Collaborator>

                      <TextField
                        disabled
                        field={{
                          name: `authors[${index}].surname`,
                          value: values.authors[index].surname,
                        }}
                        form={formProps}
                        label={s('form.surname')}
                      />

                      <TextField
                        disabled
                        field={{
                          name: `authors[${index}].givenNames`,
                          value: values.authors[index].givenNames,
                        }}
                        form={formProps}
                        label={s('form.givenNames')}
                      />
                    </div>
                  )
                })}

                {values.editors.map((editor, index) => {
                  return (
                    <div key={uuid()}>
                      <Collaborator>Editor {index + 1} </Collaborator>

                      <TextField
                        disabled
                        field={{
                          name: `editors[${index}].surname`,
                          value: values.editors[index].surname,
                        }}
                        form={formProps}
                        label={s('form.surname')}
                      />

                      <TextField
                        disabled
                        field={{
                          name: `editors[${index}].givenNames`,
                          value: values.editors[index].givenNames,
                        }}
                        form={formProps}
                        label={s('form.givenNames')}
                      />
                    </div>
                  )
                })}

                {values.collaborativeAuthors.map((c, index) => {
                  return (
                    <div key={uuid()}>
                      <Collaborator>
                        Collaborative author {index + 1}
                      </Collaborator>

                      <TextField
                        disabled
                        field={{
                          name: `collaborativeAuthors[${index}].givenName`,
                          value: values.collaborativeAuthors[index].givenName,
                        }}
                        form={formProps}
                        label={s('form.givenNames')}
                      />
                    </div>
                  )
                })}
              </FormSection>

              {showSubmitButton && (
                <ButtonWrapper>
                  <Button status="primary" type="submit">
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

BookComponentMetatadataForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  initialFormValues: PropTypes.shape({
    title: PropTypes.string,
    subTitle: PropTypes.string,
    altTitle: PropTypes.string,
    label: PropTypes.string,
    chapterId: PropTypes.string,
    bcmsId: PropTypes.string,
    language: PropTypes.string,
    dateOfPublication: {
      startYear: PropTypes.string,
      endYear: PropTypes.string,
    },
    dateCreated: PropTypes.shape({
      startYear: PropTypes.string,
      endYear: PropTypes.string,
    }),
    dateUpdated: PropTypes.shape({
      startYear: PropTypes.string,
      endYear: PropTypes.string,
    }),
    dateRevised: PropTypes.shape({
      startYear: PropTypes.string,
      endYear: PropTypes.string,
    }),
    authors: PropTypes.arrayOf(
      PropTypes.shape({
        givenNames: PropTypes.string,
        surname: PropTypes.string,
      }),
    ),
    collaborativeAuthors: PropTypes.arrayOf(
      PropTypes.shape({
        givenName: PropTypes.string,
      }),
    ),
    editors: PropTypes.arrayOf(
      PropTypes.shape({
        givenNames: PropTypes.string,
        surname: PropTypes.string,
      }),
    ),
  }),
  showSubmitButton: PropTypes.bool,
  submitButtonLabel: PropTypes.string,
}

BookComponentMetatadataForm.defaultProps = {
  initialFormValues: {},
  showSubmitButton: false,
  submitButtonLabel: 'Submit',
}

export default BookComponentMetatadataForm
