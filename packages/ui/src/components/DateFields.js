/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { Field, ErrorMessage } from 'formik'
import { TextField, Icon as uiIcon } from '@pubsweet/ui'
import { setDefaultLocale } from 'react-datepicker'
const Root = styled.div`
  display: flex;
  align-content: center;
`
const TextFieldUI = styled(TextField)`
  margin-right: ${th('gridUnit')};
  margin-left: ${th('gridUnit')};
  height: calc(${th('gridUnit')} * 4);
  max-width: 50px;
`
const Icon = styled(uiIcon)`
  cursor: pointer;
`

const DateFields = ({
  format,
  separator = '-',
  field,
  //   form: { setFieldValue, validateField, touched, setTouched },
  onChange,
  ...props
}) => {
  const [day, setDay] = useState()
  const [month, setMonth] = useState()
  const [year, setYear] = useState()
  const [year2, setYear2] = useState()

  const [Year, YearRange, MonthYear, DayMonthYear] = [
    'YYYY',
    'YYYY-YYYY',
    'MM/YYYY',
    'DD/MM/YYYY',
  ]
  const showDay = format === DayMonthYear
  const showMonth = format === DayMonthYear || format === MonthYear
  const showYear =
    format === DayMonthYear ||
    format === MonthYear ||
    format === Year ||
    format === YearRange
  const showYear2 = format === YearRange

  const changeDay = event => {
    const { value } = event.target
    if (isNaN(value)) return setDay(1)
    if (value > 31 && value != '') return setDay(31)
    if (value < 1 && value != '') return setDay(1)
    setDay(value)
  }

  const changeMonth = event => {
    const { value } = event.target
    if (value > 12 && value != '') return setMonth(12)
    if (value < 1 && value != '') return setMonth(1)
    setMonth(value)
  }
  const changeYear = event => {
    const { value } = event.target
    if (value < 1 && value != '') return setYear(1)
    // if (value >&& value != '') return setYear(1)
    setYear(value)
  }
  const setTodayDate = () => {}
  const clearDate = () => {
    setDay('')
    setMonth('')
    setYear('')
  }
  return (
    <Root>
      {showDay ? (
        <TextFieldUI
          value={day}
          placeholder="DD"
          onChange={event => changeDay(event)}
        />
      ) : null}

      {showDay && showMonth ? separator : ''}
      {showMonth ? (
        <TextFieldUI
          value={month}
          placeholder="MM"
          onChange={event => changeMonth(event)}
        />
      ) : null}
      {showMonth && showYear ? separator : ''}
      {showYear ? (
        <TextFieldUI
          value={year}
          placeholder="YYYY"
          onChange={event => changeYear(event)}
        />
      ) : null}
      {showYear && showYear2 ? separator : ''}
      {showYear2 ? (
        <TextFieldUI
          value={year2}
          placeholder="YYYY"
          onChange={event => changeYear(event)}
        />
      ) : null}

      <Icon title="Today Date" onClick={() => setTodayDate()}>
        crosshair
      </Icon>
      <Icon title="Clear Date" color="red" onClick={() => clearDate()}>
        x
      </Icon>
    </Root>
  )
}
export default DateFields
