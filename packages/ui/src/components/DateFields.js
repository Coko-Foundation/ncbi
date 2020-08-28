/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { TextField, Icon as uiIcon, ErrorText } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Field, ErrorMessage } from 'formik'
import { setDefaultLocale } from 'react-datepicker'
import moment from 'moment'
import { set } from 'lodash'
//#region  styled components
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
//#endregion
//#region  constants and functions
const [Year, YearRange, MonthYear, DayMonthYear] = [
  'YYYY',
  'YYYY-YYYY',
  'MM/YYYY',
  'DD/MM/YYYY',
]
const convertStringToDate = (format, dateString) => {
  let isValid = true
  let returnDate
  let returnObject = { day: null, month: null, year: null, year2: null }
  if (dateString) {
    switch (format) {
      case DayMonthYear: {
        isValid = moment(dateString, DayMonthYear).isValid()
        isValid ? (returnDate = moment(dateString, DayMonthYear)) : null
        if (isValid)
          returnObject = {
            day:
              returnDate.date() < 10
                ? '0' + returnDate.date()
                : returnDate.date(),
            month:
              returnDate.month() + 1 < 10
                ? '0' + (returnDate.month() + 1)
                : returnDate.month() + 1,
            year: returnDate.year(),
            year2: null,
          }
        break
      }
      case MonthYear: {
        const dt = dateString.split('/')
        isValid = moment(dateString, MonthYear).isValid()
        const isValidCustom = moment(`${dt[1]}/${dt[2]}`, MonthYear).isValid()
        if (isValid) {
          returnDate = moment(dateString, MonthYear)
        } else {
          if (isValidCustom) {
            //in case the previous date has had different format
            returnDate = moment(`${dt[1]}/${dt[2]}`, MonthYear)
          } else {
            returnDate = null
          }
        }
        if (isValid || isValidCustom)
          returnObject = {
            day: null,
            month:
              returnDate.month() + 1 < 10
                ? '0' + (returnDate.month() + 1)
                : returnDate.month() + 1,
            year: returnDate.year(),
            year2: null,
          }

        break
      }
      case Year: {
        isValid = moment(dateString, Year).isValid()
        isValid
          ? (returnObject = {
              day: null,
              month: null,
              year: dateString,
              year2: null,
            })
          : null
        break
      }
      case YearRange: {
        console.log(dateString, dateString.split('-'))
        const years = dateString.split('-')
        isValid =
          moment(years[0], Year, true).isValid() &&
          moment(years[1], Year, true).isValid()
        isValid
          ? (returnObject = {
              day: null,
              month: null,
              year: years[0],
              year2: years[1],
            })
          : null
        break
      }
      default:
      // code block
    }
    return returnObject
  }
}
//#endregion

const DateFields = ({
  format,
  separator = '-',
  field,
  form: { setFieldValue, setFieldError, validateForm },
}) => {
  const dateObject = convertStringToDate(format, field.value)
  const [day, setDay] = useState(dateObject?.day)
  const [month, setMonth] = useState(dateObject?.month)
  const [year, setYear] = useState(dateObject?.year)
  const [year2, setYear2] = useState(dateObject?.year2)
  const [error, setError] = useState('')

  const showDay = format === DayMonthYear
  const showMonth = format === DayMonthYear || format === MonthYear
  const showYear =
    format === DayMonthYear ||
    format === MonthYear ||
    format === Year ||
    format === YearRange
  const showYear2 = format === YearRange
  const checkDateValidity = (_day, _month, _year, _year2) => {
    let isValid = true
    let date = ''
    if (!_day && !_month && !_year && !_year2) {
      return setError('')
    }
    switch (format) {
      case DayMonthYear: {
        isValid = moment(
          `${_day}/${_month}/${_year}`,
          DayMonthYear,
          true,
        ).isValid()
        isValid ? (date = `${_day}/${_month}/${_year}`) : null
        break
      }
      case MonthYear: {
        isValid = moment(`${_month}/${_year}`, MonthYear, true).isValid()
        isValid ? (date = `${_month}/${_year}`) : null
        break
      }
      case Year: {
        isValid = moment(`${_year}`, Year, true).isValid()
        isValid ? (date = `${_year}`) : null
        break
      }
      case YearRange: {
        isValid =
          moment(`${_year}`, Year, true).isValid() &&
          moment(`${_year2}`, Year, true).isValid()
        isValid ? (date = `${_year}-${_year2}`) : null
        break
      }
      default:
      // code block
    }
    if (isValid) {
      // setFullDate(date)
      setFieldError(field.name, '')
      setError('')
    } else {
      setFieldError(field.name, 'Not a valid Date')
      // setError('Not a valid Date')
      validateForm()
      // setFullDate('')
    }
    // setFullDate(date)
    return date
  }

  useEffect(() => {
    const dt = checkDateValidity(day, month, year, year2)
    dt ? setFieldValue(field.name, dt) : null
  }, [day, month, year, year2])

  //#region  handle sepparate filed changes
  const changeDay = event => {
    const { value } = event.target
    if (isNaN(value)) return setDay('')
    if (value > 31 && value != '') return setDay(31)
    if (value < 0 && value != '') return setDay(1)
    setDay(value)
    // checkDateValidity(value, month, year, year2)
  }

  const changeMonth = event => {
    const { value } = event.target
    if (isNaN(value)) return setMonth('')
    if (value > 12 && value != '') return setMonth(12)
    if (value < 0 && value != '') return setMonth(1)
    setMonth(value)
    // checkDateValidity(day, value, year, year2)
  }
  const changeYear = event => {
    const thisyear = moment().format('YYYY')
    const { value } = event.target
    const IsValidDate = isNaN(value) || (value < 0 && value != '')
    if (IsValidDate) return setYear('')
    setYear(value)
    checkDateValidity(day, month, value, year2)
  }

  const changeYear2 = event => {
    const { value } = event.target
    const thisyear = moment().format('YYYY')
    const IsValidDate = isNaN(value) || (value < 0 && value != '')
    if (IsValidDate) return setYear2('')
    setYear2(value)
    // checkDateValidity(day, month, year, value)
  }
  //#endregion

  //#region  icons functions
  const setTodayDate = () => {
    const day = moment().format('DD')
    const month = moment().format('MM')
    const thisyear = moment().format('YYYY')
    setDay(day)
    setMonth(month)
    setYear(thisyear)
    setYear2(thisyear)
  }
  const clearDate = () => {
    setDay('')
    setMonth('')
    setYear('')
    setYear2('')
    setFieldValue(field.name, '')
  }
  //#endregion

  //#region  day and month number format
  const onBlurDay = event => {
    let { value } = event.target
    value = Number(value)
    value < 10 ? setDay('0' + value) : null
    checkDateValidity(day, month, year)
  }
  const onBlurMonth = event => {
    let { value } = event.target
    value = Number(value)
    value < 10 ? setMonth('0' + value) : null
    checkDateValidity(day, month, year)
  }
  //#endregion
  return (
    <>
      <Root>
        {showDay ? (
          <TextFieldUI
            value={day}
            placeholder="DD"
            onBlur={event => onBlurDay(event)}
            onChange={event => changeDay(event)}
          />
        ) : null}

        {showDay && showMonth ? separator : ''}
        {showMonth ? (
          <TextFieldUI
            value={month}
            placeholder="MM"
            onBlur={event => onBlurMonth(event)}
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
        {showYear && showYear2 ? '-' : ''}
        {showYear2 ? (
          <TextFieldUI
            value={year2}
            placeholder="YYYY"
            onChange={event => changeYear2(event)}
          />
        ) : null}
        <Icon title="Today Date" onClick={() => setTodayDate()} color="#8a8383">
          crosshair
        </Icon>
        <Icon title="Clear Date" color="red" onClick={() => clearDate()}>
          x
        </Icon>
      </Root>
      <ErrorText>{error}</ErrorText>
    </>
  )
}
export default DateFields
