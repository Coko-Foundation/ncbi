/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-vars */
/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { Formik, Field, ErrorMessage } from 'formik'
import { pick } from 'lodash'
import {
  ErrorText,
  TextField as uiTextField,
  TextArea as uiTextArea,
  Button,
} from '@pubsweet/ui'
import { useMutation } from '@apollo/react-hooks'

import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import styled from 'styled-components'

import query from '../graphql'
import { ActionBar, Notification } from '../../../components'
import AuthorsContainer from '../Book/Form'
import ConstantsContext from '../../../../../client/app/constantsContext'

const Wraper = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
  width: 100%;
`
const FormRoot = styled.div`
  margin-left: calc(${th('gridUnit')}* 2);
`
const Column = styled.div`
  width: 50%;
  padding-right: calc(${th('gridUnit')} * 5);
  display: inline-block;
`

const InputWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`

const TextArea = styled(uiTextArea)`
  margin-bottom: 0 !important;
  border: 1px dashed ${th('colorBorder')};
  margin-left: auto;
  &:focus {
    border: 1px dashed ${th('colorPrimary')};
  }
`

const UiField = styled(Field)`
  width: 70%;
  height: calc(${th('gridUnit')} * 4);
`

const TextAreaField = styled(Field)`
  height: calc(${th('gridUnit')} * 20);
  width: 100%;
`

const StyledWrapper = styled.div`
  width: 70%;
  input {
    border: none;
    border-bottom: 1px dashed gray;
    overflow: hidden;
    justify-content: space-around;
    width: 100%;
  }
  .react-datepicker-wrapper {
    width: 100%;
  }
`

const TextAreaFieldWrapper = styled.div`
  width: 70%;
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const TextAreaFieldComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

const BookComponentMetadata = ({ values }) => {
  location.hash = 'metadata'
  const { s } = useContext(ConstantsContext)
  const [updateBookComponent, { error }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  return (
    <>
      <Formik
        initialValues={values}
        onSubmit={async values => {
          values.metadata.author = values.metadata.author.filter(props => {
            delete props.__typename
            delete props.id
            return true
          })
          const saveData = await updateBookComponent({
            variables: {
              id: values.id,
              input: pick(values, ['abstract', 'metadata', 'title']),
            },
          })
          const notification = {
            message: error
              ? s('notifications.errorUpdateMetadata')
              : s('notifications.succesUpdateMetadata'),
            type: error ? 'danger' : 'success',
          }
          Notification(notification)
        }}
      >
        {props => {
          const { values, errors, handleSubmit, setFieldValue } = props

          !values.metadata ? (values.metadata = {}) : null
          !values.metadata.author ? (values.metadata.author = []) : null
          return (
            <form onSubmit={handleSubmit}>
              <FormRoot>
                <Wraper>
                  <Column>
                    <InputWrapper>
                      <label htmlFor="title">Title *</label>
                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="title"
                      />
                    </InputWrapper>
                    <ErrorMessage component={ErrorText} name="title" />

                    <InputWrapper>
                      <label htmlFor="Id">ID </label>
                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="metadata.book_component_id"
                      />
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.book_component_id"
                    />

                    <InputWrapper>
                      <label htmlFor="sub_title">Subtitle </label>
                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="metadata.sub_title"
                      />
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.sub_title"
                    />

                    <InputWrapper>
                      <label htmlFor="alt_title">Alternative title </label>
                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="metadata.alt_title"
                      />
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.alt_title"
                    />

                    <InputWrapper>
                      <label htmlFor="date_created">Date created</label>
                      <StyledWrapper>
                        <DatePicker
                          name="metadata.date_created"
                          onChange={date => {
                            setFieldValue(
                              'metadata.date_created',
                              moment(date).format('YYYY-MM-DD'),
                            )
                          }}
                          placeholderText="YYYY-MM-DD"
                          showMonthDropdown
                          showYearDropdown
                          todayButton="Today"
                          value={values.metadata.date_created}
                        />
                      </StyledWrapper>
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.date_created"
                    />
                  </Column>
                  <Column>
                    <InputWrapper>
                      <label htmlFor="date_updated">Date updated</label>
                      <StyledWrapper>
                        <DatePicker
                          name="metadata.date_updated"
                          onChange={date => {
                            setFieldValue(
                              'metadata.date_updated',
                              moment(date).format('YYYY-MM-DD'),
                            )
                          }}
                          placeholderText="YYYY-MM-DD"
                          showMonthDropdown
                          showYearDropdown
                          todayButton="Today"
                          value={values.metadata.date_updated}
                        />
                      </StyledWrapper>
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.date_updated"
                    />

                    <InputWrapper>
                      <label htmlFor="language">Language </label>
                      <UiField
                        component={TextFieldComponent}
                        name="metadata.language"
                      />
                    </InputWrapper>
                    <ErrorMessage
                      component={ErrorText}
                      name="metadata.language"
                    />

                    <InputWrapper>
                      <label htmlFor="abstract">Abstract</label>
                      <TextAreaFieldWrapper>
                        <TextAreaField
                          component={TextAreaFieldComponent}
                          disabled
                          name="abstract"
                        />
                      </TextAreaFieldWrapper>
                    </InputWrapper>
                    <ErrorMessage component={ErrorText} name="abstract" />
                  </Column>
                </Wraper>

                <strong> Authors</strong>

                <AuthorsContainer
                  errors={errors}
                  type="author"
                  values={values}
                />
              </FormRoot>
              <ActionBar
                items={[
                  <Button
                    data-test-id="save-book-component-metadata"
                    primary
                    size="small"
                    type="submit"
                  >
                    Save
                  </Button>,
                ]}
                position="fixed"
              />
            </form>
          )
        }}
      </Formik>
    </>
  )
}

export default BookComponentMetadata
