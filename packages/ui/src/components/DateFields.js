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
const convertStringToDate = (format, dateString) => {
  let isValid = true
  let returnObject = { day: null, month: null, year: null, year2: null }
  let returnDate
  switch (format) {
    case DayMonthYear: {
      isValid = moment(dateString, DayMonthYear).isValid()
      isValid ? (returnDate = moment(dateString, DayMonthYear)) : null
      if (isValid) {
        const day = returnDate.date()
        const month = returnDate.month() + 1
        returnObject = {
          day: day < 10 ? '0' + day : day,
          month: month < 10 ? '0' + month : month,
          year: returnDate.year(),
          year2: null,
        }
      }
      break
    }
    case MonthYear: {
      const dt = dateString.split('/')
      isValid = moment(dateString, MonthYear, true).isValid()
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
      if (isValid || isValidCustom) {
        const month = returnDate.month() + 1
        returnObject = {
          day: null,
          month: month < 10 ? '0' + month : month,
          year: returnDate.year(),
          year2: null,
        }
      }
      break
    }
    case Year: {
      isValid = moment(dateString, Year).isValid()
      isValid
        ? (returnObject = {
          day: null,
          month: null,
          year: moment(dateString, Year).year(),
          year2: null,
        })
        : null
      break
    }
    case YearRange: {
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
  }
  return returnObject
}

const convertDateToString = (_format, _day, _month, _year, _year2) => {
  let date = ''
  switch (_format) {
    case DayMonthYear: {
      _day && _month && _year ? date = `${_day}/${_month}/${_year}` : ''
      break
    }
    case MonthYear: {
      date = _month && _year ? `${_month}/${_year}` : ''
      break
    }
    case Year: {
      date = _year ? `${_year}` : ''
      break
    }
    case YearRange: {
      date = _year && _year2 ? `${_year}-${year2}` : ''
      break
    }
    default:
    // code block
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
    const dt = convertDateToString(format, day, month, year, year2)
    setFieldValue(field.name, dt)
    validateForm()
  }, [day, month, year, year2])

  useEffect(() => {
    const dateObject = convertStringToDate(format, field.value)
    setDay(dateObject?.day)
    setMonth(dateObject?.month)
    setYear(dateObject?.year)
    setYear2(dateObject?.year2)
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
    value = Number(value)
    value < 10 ? setDay('0' + value) : null
    convertDateToString(format, day, month, year)
  }
  const onBlurMonth = event => {
    let { value } = event.target
    value = Number(value)
    value < 10 ? setMonth('0' + value) : null
    convertDateToString(format, day, month, year)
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
