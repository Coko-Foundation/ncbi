/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */

import React, { useContext } from 'react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { clone, pick, omit, uniqueId } from 'lodash'
import { useMutation } from '@apollo/client'
import moment from 'moment'
import styled from 'styled-components'

import {
  ErrorText,
  TextField as uiTextField,
  TextArea as uiTextArea,
} from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import query from '../graphql'
import {
  ActionBar,
  Notification,
  DateFields,
  Button,
  FixedLoader,
} from '../../../components'
import { AuthorsContainer } from '../Book/Form'
import ConstantsContext from '../../../../app/constantsContext'

// #region styled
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
  margin-bottom: 0;
  width: 100%;
`

const TextArea = styled(uiTextArea)`
  border: 1px dashed ${th('colorBorder')};
  margin-bottom: 0;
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
// #endregion styles

// #region  Formik components
const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const TextAreaComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

// eslint-disable-next-line no-unused-vars
const [Year, YearRange, MonthYear, DayMonthYear, StandartFormat] = [
  'YYYY',
  'YYYY-YYYY',
  'MM/YYYY',
  'DD/MM/YYYY',
  'YYYY-MM-DD',
]

const validateDate = (val, dateformat) => {
  let value = clone(val)
  let error

  if (value) {
    if (value.indexOf('/') === 0) {
      value = value.slice(1)
    }

    if (dateformat !== YearRange) {
      const isValidDate =
        moment(value, MonthYear, true).isValid() ||
        moment(value, DayMonthYear, true).isValid() ||
        moment(value, dateformat, true).isValid() ||
        moment(value, StandartFormat, true).isValid() ||
        moment(value, 'YYYY-M-D', true).isValid()

      if (value && !isValidDate) error = `Not a valid date`
    } else {
      const isValid =
        moment(value, dateformat).isValid() ||
        moment(value, StandartFormat).isValid()

      if (value && !isValid) error = `Not a valid date range`
    }
  }

  return error
}

const getStandartDate = date => {
  if (date.indexOf('/') === 0)
    return moment(date.slice(1), MonthYear).format(StandartFormat)
  return moment(date, DayMonthYear).format(StandartFormat)
}

// #endregion
const BookComponentMetadata = ({ values }) => {
  const { s } = useContext(ConstantsContext)

  const [updateBookComponent, { loading: updateingMeta, error }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  function hasEmptyProperties(obj) {
    let isEmpty = true

    Object.keys(obj).forEach(key => {
      if (obj[key] !== '') isEmpty = isEmpty && false
    })

    return isEmpty
  }

  const dateformat = 'DD/MM/YYYY'

  const handleSubmit = async data => {
    const submitData = omit(data, ['metadata.url'])

    submitData.metadata.author = data.metadata.author.map(item =>
      omit(item, ['__typename', 'id']),
    )

    const finalAuth = []

    submitData.metadata.author.forEach(el => {
      if (!hasEmptyProperties(el)) {
        finalAuth.push(el)
      }
    })

    submitData.metadata.author = finalAuth

    submitData.metadata.date_created = getStandartDate(
      data.metadata.date_created,
    )

    submitData.metadata.date_updated = getStandartDate(
      data.metadata.date_updated,
    )

    await updateBookComponent({
      variables: {
        id: data.id,
        input: pick(submitData, ['abstract', 'metadata', 'title']),
      },
    }).catch(res => {
      console.error(res)
    })

    const notification = {
      message: error
        ? s('notifications.errorUpdateMetadata')
        : s('notifications.succesUpdateMetadata'),
      type: error ? 'danger' : 'success',
    }

    Notification(notification)
  }

  if (!values) return null

  return (
    <Wrapper>
      <Formik initialValues={values} onSubmit={handleSubmit}>
        {props => {
          const { values: vals, errors } = props

          if (!vals.metadata) vals.metadata = {}
          if (!vals.metadata.author) vals.metadata.author = []

          return (
            <Form noValidate>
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

                <AuthorsContainer errors={errors} type="author" values={vals} />
              </FormRoot>

              <ActionBar
                leftComponent={
                  <Button
                    data-test-id="save-book-component-metadata"
                    disabled={updateingMeta}
                    key={uniqueId()}
                    status="primary"
                    type="submit"
                  >
                    {updateingMeta ? 'Saving...' : 'Save'}
                  </Button>
                }
              />
              {updateingMeta && <FixedLoader title="Saving metadata..." />}
            </Form>
          )
        }}
      </Formik>
    </Wrapper>
  )
}

export default BookComponentMetadata
