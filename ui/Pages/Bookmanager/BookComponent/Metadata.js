/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable camelcase */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-vars */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */

import React, { useContext } from 'react'
import { Formik, Field, ErrorMessage } from 'formik'
import { pick, omit, uniqueId } from 'lodash'
import {
  ErrorText,
  TextField as uiTextField,
  TextArea as uiTextArea,
} from '@pubsweet/ui'
import { useMutation } from '@apollo/client'
import moment from 'moment'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import query from '../graphql'
import {
  ActionBar,
  Notification,
  DateFields,
  Button,
} from '../../../components'
import AuthorsContainer from '../Book/Form'
import ConstantsContext from '../../../../app/constantsContext'

// #region  Styled components
const Wrapper = styled.div`
  height: 100%;

  > form {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
`

// TO DO - rename when refactoring happens
const Wraper = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
  width: 100%;
`

const FormRoot = styled.div`
  flex-grow: 1;
  margin-left: calc(${th('gridUnit')}* 2);
`

const Column = styled.div`
  display: inline-block;
  padding-right: calc(${th('gridUnit')} * 5);
  width: 50%;
`

const InputWrapper = styled.div`
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: calc(${th('gridUnit')} * 3);
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`

const TextArea = styled(uiTextArea)`
  border: 1px dashed ${th('colorBorder')};
  margin-bottom: 0 !important;
  margin-left: auto;

  &:focus {
    border: 1px dashed ${th('colorPrimary')};
  }
`

const UiField = styled(Field)`
  height: calc(${th('gridUnit')} * 4);
  width: 70%;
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
    justify-content: space-around;
    overflow: hidden;
    width: 100%;
  }

  .react-datepicker-wrapper {
    width: 100%;
  }
`

const TextAreaFieldWrapper = styled.div`
  width: 70%;
`

// #endregion
// #region  Formik components
const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const TextAreaComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

const [Year, YearRange, MonthYear, DayMonthYear, StandartFormat] = [
  'YYYY',
  'YYYY-YYYY',
  'MM/YYYY',
  'DD/MM/YYYY',
  'YYYY-MM-DD',
]

const validateDate = (value, dateformat) => {
  let error

  if (value) {
    if (dateformat !== YearRange) {
      const isValidDate =
        moment(value, DayMonthYear, true).isValid() ||
        moment(value, dateformat, true).isValid() ||
        moment(value, StandartFormat, true).isValid() ||
        moment(value, 'YYYY-M-D', true).isValid()

      value && !isValidDate ? (error = `Not a valid date`) : null
    } else {
      const isValid =
        moment(value, dateformat).isValid() ||
        moment(value, StandartFormat).isValid()

      value && !isValid ? (error = `Not a valid date range`) : null
    }
  }

  return error
}

// #endregion
const BookComponentMetadata = ({ values, dateformat }) => {
  location.hash = 'metadata'
  const { s } = useContext(ConstantsContext)

  const [updateBookComponent, { error }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  const getStandartDate = date =>
    date ? moment(date, DayMonthYear).format(StandartFormat) : null

  return values && dateformat ? (
    <Wrapper>
      <Formik
        initialValues={values}
        onSubmit={async values => {
          values.metadata.author = values.metadata.author.map(item =>
            omit(item, ['__typename', 'id']),
          )

          values.metadata.date_created = getStandartDate(
            values.metadata.date_created,
          )

          values.metadata.date_updated = getStandartDate(
            values.metadata.date_updated,
          )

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

                    <InputWrapper>
                      <label htmlFor="alt_title">Alternative title </label>

                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="metadata.alt_title"
                      />
                    </InputWrapper>

                    <InputWrapper>
                      <label htmlFor="Id">Chapter ID </label>

                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="metadata.book_component_id"
                        readonly
                      />
                    </InputWrapper>

                    <InputWrapper>
                      <label htmlFor="Id">BCMS ID </label>

                      <UiField
                        component={TextFieldComponent}
                        disabled
                        name="alias"
                        readonly
                      />
                    </InputWrapper>

                    <InputWrapper>
                      <label htmlFor="date_created">Date created</label>

                      <StyledWrapper>
                        <UiField
                          component={DateFields}
                          format={dateformat}
                          name="metadata.date_created"
                          separator="/"
                          validate={value => validateDate(value, dateformat)}
                        />

                        {errors?.metadata?.date_created ? (
                          <ErrorText>
                            {errors?.metadata?.date_created}
                          </ErrorText>
                        ) : null}
                      </StyledWrapper>
                    </InputWrapper>
                  </Column>

                  <Column>
                    <InputWrapper>
                      <label htmlFor="date_updated">Date updated</label>

                      <StyledWrapper>
                        <UiField
                          component={DateFields}
                          format={dateformat}
                          name="metadata.date_updated"
                          separator="/"
                          validate={value => validateDate(value, dateformat)}
                        />

                        {errors?.metadata?.date_updated ? (
                          <ErrorText>
                            {errors?.metadata?.date_updated}
                          </ErrorText>
                        ) : null}
                      </StyledWrapper>
                    </InputWrapper>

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
                          component={TextAreaComponent}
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
                leftComponent={
                  <Button
                    data-test-id="save-book-component-metadata"
                    key={uniqueId()}
                    onClick={handleSubmit}
                    status="primary"
                  >
                    Save
                  </Button>
                }
              />
            </form>
          )
        }}
      </Formik>
    </Wrapper>
  ) : null
}

export default BookComponentMetadata
