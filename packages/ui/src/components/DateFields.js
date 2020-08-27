/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { Field, ErrorMessage } from 'formik'
import { TextField } from '@pubsweet/ui'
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

  return (
    <Root>
      {showDay ? (
        <TextFieldUI
          value={day}
          placeholder="DD"
          onChange={event => setDay(event.target.value)}
        />
      ) : null}

      {showDay && showMonth ? separator : ''}
      {showMonth ? (
        <TextFieldUI
          value={month}
          placeholder="MM"
          onChange={event => setMonth(event.target.value)}
        />
      ) : null}
      {showMonth && showYear ? separator : ''}
      {showYear ? (
        <TextFieldUI
          value={year}
          placeholder="YYYY"
          onChange={event => setYear(event.target.value)}
        />
      ) : null}
      {showYear && showYear2 ? separator : ''}
      {showYear2 ? (
        <TextFieldUI
          value={year2}
          placeholder="YYYY"
          onChange={event => setYear2(event.target.value)}
        />
      ) : null}
    </Root>
  )
}
export default DateFields
