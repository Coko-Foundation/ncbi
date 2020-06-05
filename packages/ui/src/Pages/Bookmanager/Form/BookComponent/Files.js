/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { Field, ErrorMessage } from 'formik'
import {
  ErrorText,
  TextField as uiTextField,
  TextArea as uiTextArea,
} from '@pubsweet/ui'
import DatePicker from 'react-datepicker'

import 'react-datepicker/dist/react-datepicker.css'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import styled from 'styled-components'

const Wraper = styled.div`
  display: flex;
  padding: ${th('gridUnit')};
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
  min-width: 600px !important;
  max-width: 70% !important;
  height: calc(${th('gridUnit')} * 20);
`

const StyledWrapper = styled.div`
  width: 70%;
  [name='metadata.pub_date'] {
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

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const TextAreaFieldComponent = ({ field, form, ...props }) => (
  <TextArea {...field} {...props} />
)

const FormBookComponentFiles = ({ errors, setFieldValue, values }) => (
  <Wraper>files</Wraper>
)

export default FormBookComponentFiles
