/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { TextField, Icon as uiIcon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'

//#region Styled components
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
//#region Constants and functions
const [Year, YearRange, MonthYear, DayMonthYear] = [
  'YYYY',
  'YYYY-YYYY',
  'MM/YYYY',
  'DD/MM/YYYY',
]
const get2DigitNumber = (number) => {
  return Number(number) < 10 ? '0' + Number(number) : number
}
const convertStringToDate = (format, dateString) => {
  const emptyObject = { day: null, month: null, year: null, year2: null }
  let isValid, returnObject, returnDate
  switch (format) {
    case DayMonthYear: {
      isValid = moment(dateString, DayMonthYear, true).isValid()
      if (isValid) {
        returnDate = moment(dateString, DayMonthYear)
        const day = returnDate.date()
        const month = returnDate.month() + 1
        returnObject = {
          day: get2DigitNumber(day),
          month: get2DigitNumber(month),
          year: returnDate.year(),
          year2: null,
        }
      }
      break
    }
    case MonthYear: {
      isValid = moment(dateString, MonthYear, true).isValid()
      const dt = dateString?.split('/') || []
      // in case the previous date has had different format
      const isValidCustom = dt.length > 2 ? moment(`${dt[1]}/${dt[2]}`, MonthYear, true).isValid() : false
      if (isValid) {
        returnDate = moment(dateString, MonthYear)
      } else if (isValidCustom) {
        returnDate = moment(`${dt[1]}/${dt[2]}`, MonthYear)
      }
      if (isValid || isValidCustom) {
        const month = returnDate.month() + 1
        returnObject = {
          day: null,
          month: get2DigitNumber(month),
          year: returnDate.year(),
          year2: null,
        }
      }
      break
    }
    case Year: {
      isValid = moment(dateString, Year).isValid()
      returnObject = isValid
        ? {
          day: null,
          month: null,
          year: moment(dateString, Year).year(),
          year2: null,
        }
        : emptyObject
      break
    }
    case YearRange: {
      const years = dateString?.split('-') || []
      isValid = years.length == 2 ?
        moment(years[0], Year, true).isValid() &&
        moment(years[1], Year, true).isValid() : false
      returnObject = isValid
        ? {
          day: null,
          month: null,
          year: years[0],
          year2: years[1],
        }
        : emptyObject
      break
    }
    default:
  }
  return returnObject
}

const convertDateToString = (_format, _day, _month, _year, _year2) => {
  let date = ''
  switch (_format) {
    case DayMonthYear: {
      date = _day || _month || _year ? `${_day}/${_month}/${_year}` : ''
      break
    }
    case MonthYear: {
      date = _month || _year ? `${_month}/${_year}` : ''
      break
    }
    case Year: {
      date = _year ? `${_year}` : ''
      break
    }
    case YearRange: {
      date = _year || _year2 ? `${_year}-${_year2}` : ''
      break
    }
    default:
      date = ''
  }
  return date
}
//#endregion

const DateFields = ({
  format,
  separator = '/',
  field,
  form: { setFieldValue, validateForm },
}) => {
  // conditions to show the fields
  const showDay = format === DayMonthYear
  const showMonth = format === DayMonthYear || format === MonthYear
  const showYear =
    format === DayMonthYear ||
    format === MonthYear ||
    format === Year ||
    format === YearRange
  const showYear2 = format === YearRange

  const [day, setDay] = useState()
  const [month, setMonth] = useState()
  const [year, setYear] = useState()
  const [year2, setYear2] = useState()


  useEffect(() => {
    if (day || month || year || year2) {
      const dt = convertDateToString(format, day, month, year, year2)
      setFieldValue(field.name, dt)
      validateForm()
    }
  }, [day, month, year, year2])

  useEffect(() => {
    let dateObject
    dateObject = convertStringToDate(format, field.value)
    if (dateObject) {
      setDay(dateObject.day)
      setMonth(dateObject.month)
      setYear(dateObject.year)
      setYear2(dateObject.year2)
    }
  }, [])

  //#region Handle sepparate filed changes
  const changeDay = event => {
    const { value } = event.target
    if (isNaN(value)) return setDay('')
    if (value > 31 && value != '') return setDay(31)
    if (value < 0 && value != '') return setDay(1)
    setDay(value)
  }

  const changeMonth = event => {
    const { value } = event.target
    if (isNaN(value)) return setMonth('')
    if (value > 12 && value != '') return setMonth(12)
    if (value < 0 && value != '') return setMonth(1)
    setMonth(value)
  }
  const changeYear = event => {
    const thisyear = moment().format('YYYY')
    const { value } = event.target
    const IsValidDate = isNaN(value) || (value < 0 && value != '')
    if (IsValidDate) return setYear('')
    setYear(value)
    // convertDateToString(format, day, month, value, year2)
  }

  const changeYear2 = event => {
    const { value } = event.target
    const thisyear = moment().format('YYYY')
    const IsValidDate = isNaN(value) || (value < 0 && value != '')
    if (IsValidDate) return setYear2('')
    setYear2(value)
  }
  //#endregion

  //#region Icons click functions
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

  //#region Day and month number format
  const onBlurDay = event => {
    let { value } = event.target
    if (value) {
      setDay(get2DigitNumber(value))
      convertDateToString(format, day, month, year, null)
    }

  }
  const onBlurMonth = event => {
    let { value } = event.target
    if (value) {
      setMonth(get2DigitNumber(value))
      convertDateToString(format, day, month, year, null)
    }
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
    </>
  )
}
export default DateFields
