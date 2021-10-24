import React, { useEffect, useReducer } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import PropTypes from 'prop-types'
import { TextField } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import Icon from './Icon'
import Label from './Label'

// #region Styled components
const Root = styled.div`
  align-content: center;
  align-items: center;
  display: flex;
  line-height: 16px;
`

const ElementWraper = styled.div`
  display: flex;
  flex-direction: column;
`

const SeparatourUi = styled.div`
  align-self: center;
  margin-left: ${th('gridUnit')};
  margin-right: ${th('gridUnit')};
`

const TextFieldUI = styled(TextField)`
  border-width: 0px;
  height: 34px;
  line-height: 16px;
  margin-bottom: 0;
  max-width: 64px;
  width: ${props => (props.width ? props.width : '100%')};

  [type='text'] {
    border-color: ${th('colorBorder')};
    border-radius: ${th('borderRadius')};
    border-style: solid;
    border-width: 1px;
    color: ${th('colorText')};
  }
`

const Input = styled.input`
  display: none;
`

const UIcon = styled(Icon)`
  cursor: pointer;
`

const [Year, YearRange, MonthYear, DayMonthYear, StandartFormat] = [
  'YYYY',
  'YYYY-YYYY',
  'MM/YYYY',
  'DD/MM/YYYY',
  'YYYY-MM-DD',
]

const get2DigitNumber = number => {
  if (number) {
    return Number(number) < 10 ? `0${Number(number)}` : number
  }

  return number
}

// eslint-disable-next-line no-unused-vars
const convertStringToDate = (format, dateString) => {
  const emptyObject = { day: null, month: null, year: null, year2: null }
  let isValid, returnObject
  let returnDate = emptyObject

  switch (format) {
    case DayMonthYear: {
      isValid = moment(dateString, DayMonthYear, true).isValid()
      const isValidStandart = moment(dateString, StandartFormat).isValid()

      if (isValid || isValidStandart) {
        returnDate = isValid
          ? moment(dateString, DayMonthYear)
          : moment(dateString, StandartFormat)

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
      isValid =
        moment(dateString, MonthYear, true).isValid() ||
        moment(dateString, DayMonthYear, true).isValid()

      const isValidStandart = moment(dateString, StandartFormat).isValid()

      if (isValid || isValidStandart) {
        returnDate = isValid
          ? moment(dateString, DayMonthYear)
          : moment(dateString, StandartFormat)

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
      isValid = moment(dateString, Year, true).isValid()
      const isValidCustom = moment(dateString, DayMonthYear).isValid()

      if (isValid) {
        returnObject = {
          day: '01',
          month: '01',
          year: moment(dateString, Year).year(),
          year2: null,
        }
      } else if (isValidCustom) {
        returnObject = {
          day: '01',
          month: '01',
          year: moment(dateString, DayMonthYear).year(),
          year2: null,
        }
      } else {
        returnObject = emptyObject
      }

      break
    }

    case YearRange: {
      const years = dateString?.split('-') || ['', '']
      if (years.length < 2) years.push('')
      years[0] = moment(years[0], Year, true).isValid() ? years[0] : null
      years[1] = moment(years[1], Year, true).isValid() ? years[1] : null

      returnObject = {
        day: null,
        month: null,
        year: years[0],
        year2: years[1],
      }

      break
    }

    default:
  }

  return returnObject
}

const reducer = (state, action) => {
  let newState
  // eslint-disable-next-line no-console
  console.log({ state, action })

  switch (action.type) {
    case 'setDay':
      {
        let inputValue = action.payload.value
        // eslint-disable-next-line no-console
        console.log(inputValue)
        if (Number.isNaN(inputValue)) inputValue = ''
        if (inputValue > 31 && inputValue !== '') inputValue = '31'
        if (inputValue < 0 && inputValue !== '') inputValue = '01'
        newState = { ...state, day: inputValue }
      }

      break

    case 'setMonth': {
      let inputValue = action.payload.value
      if (Number.isNaN(inputValue)) inputValue = ''
      if (inputValue > 12 && inputValue !== '') inputValue = '12'
      if (inputValue < 0 && inputValue !== '') inputValue = '01'
      newState = { ...state, month: inputValue }
      break
    }

    case 'setYear': {
      let inputValue = action.payload.value
      if (Number.isNaN(inputValue) || inputValue < 0) inputValue = ''
      // if (inputValue < 1900 && inputValue !== '') inputValue = 1900
      newState = { ...state, year: inputValue }
      break
    }

    case 'setStartYear': {
      let inputValue = action.payload.value
      if (Number.isNaN(inputValue) || inputValue < 0) inputValue = ''
      // if (inputValue < 1900 && inputValue !== '') inputValue = 1900
      newState = { startYear: inputValue, endYear: state.endYear }
      break
    }

    case 'setEndYear': {
      let inputValue = action.payload.value
      if (Number.isNaN(inputValue) || inputValue < 0) inputValue = ''
      // if (inputValue < 1900 && inputValue !== '') inputValue = 1900
      newState = { startYear: state.startYear, endYear: inputValue }
      break
    }

    case 'clearDate': {
      const { isDateRange } = action.payload

      newState = !isDateRange
        ? { day: '', month: '', year: '' }
        : { startYear: '', endYear: '' }

      break
    }

    case 'setTodayDate': {
      const thisDay = moment().format('DD')
      const thisMonth = moment().format('MM')
      const thisyear = moment().format('YYYY')
      const { isDateRange } = action.payload

      newState = !isDateRange
        ? { day: thisDay, month: thisMonth, year: thisyear }
        : { startYear: thisyear, endYear: thisyear }

      break
    }

    case 'onBlurInputDay': {
      const inputValue = action.payload.value
      newState = { ...state, day: get2DigitNumber(inputValue) }
      break
    }

    case 'onBlurInputMonth': {
      const inputValue = action.payload.value
      newState = { ...state, month: get2DigitNumber(inputValue) }
      break
    }

    case 'onBlurInputYear': {
      let inputValue = action.payload.value

      if (inputValue) {
        if (inputValue < 1900 && inputValue !== '') inputValue = 1900
        newState = { ...state, year: get2DigitNumber(inputValue) }
      } else {
        newState = state
      }

      break
    }

    default:
      throw new Error(`none of actions above${action.type}`)
  }

  return newState
}

const DateInput = ({
  isDateRange,
  separator,
  label,
  name,
  value,
  disabled,
  onChange,
}) => {
  // conditions to show the fields
  // const formatCalc = isDateRange ? 'YYYY-YYYY' : 'DD/MM/YYYY'
  // const dateObject = convertStringToDate(formatCalc, value) || {}
  const [state, dispatch] = useReducer(reducer, value)

  useEffect(() => {
    onChange(state)
  }, [state])

  return (
    <ElementWraper>
      {label && <Label value={label} />}
      <Root>
        <Input name={name} type="checkbox" value={state} />
        {!isDateRange ? (
          <>
            <TextFieldUI
              disabled={disabled}
              onBlur={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'onBlurInputDay',
                })
              }
              onChange={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'setDay',
                })
              }
              placeholder="DD"
              value={state.day}
            />
            <SeparatourUi>{separator}</SeparatourUi>
            <TextFieldUI
              disabled={disabled}
              onBlur={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'onBlurInputMonth',
                })
              }
              onChange={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'setMonth',
                })
              }
              placeholder="MM"
              value={state.month}
            />
            <SeparatourUi>{separator}</SeparatourUi>
            <TextFieldUI
              disabled={disabled}
              onBlur={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'onBlurInputYear',
                })
              }
              onChange={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'setYear',
                })
              }
              placeholder="YYYY"
              value={state.year}
            />
          </>
        ) : (
          <>
            <TextFieldUI
              disabled={disabled}
              onChange={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'setStartYear',
                })
              }
              placeholder="YYYY"
              value={state.startYear}
            />
            -
            <TextFieldUI
              disabled={disabled}
              onChange={event =>
                dispatch({
                  payload: {
                    value: event.target.value,
                  },
                  type: 'setEndYear',
                })
              }
              placeholder="YYYY"
              value={state.endYear}
            />
          </>
        )}

        {!disabled && (
          <>
            <UIcon
              color="#8a8383"
              onClick={() =>
                dispatch({
                  type: 'setTodayDate',
                  payload: {
                    isDateRange,
                  },
                })
              }
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  dispatch({
                    type: 'setTodayDate',
                    payload: {
                      isDateRange,
                    },
                  })
                }
              }}
              tabIndex={0}
              title="Today Date"
            >
              crosshair
            </UIcon>
            <UIcon
              color="red"
              onClick={() =>
                dispatch({
                  type: 'clearDate',
                  payload: {
                    isDateRange,
                  },
                })
              }
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  dispatch({
                    type: 'clearDate',
                    payload: {
                      isDateRange,
                    },
                  })
                }
              }}
              tabIndex={0}
              title="Clear Date"
            >
              x
            </UIcon>
          </>
        )}
      </Root>
    </ElementWraper>
  )
}

DateInput.propTypes = {
  /** Boolean, determines if Date is  year range or date (day-month-year) */
  isDateRange: PropTypes.bool,
  /** Optional separator for in between date fields */
  separator: PropTypes.oneOf(['/', '-', '.']),
  /** Date disabled state */
  disabled: PropTypes.bool,
  /** Label of date input */
  label: PropTypes.string,
  /** value can be only object of two types */
  value: PropTypes.oneOfType([
    PropTypes.shape({
      day: PropTypes.string,
      month: PropTypes.string,
      year: PropTypes.string,
    }),
    PropTypes.shape({
      startYear: PropTypes.string,
      endYear: PropTypes.string,
    }),
  ]),
  /**  input name */
  name: PropTypes.string,
  onChange: PropTypes.func,
}

DateInput.defaultProps = {
  isDateRange: false,
  separator: '/',
  disabled: false,
  label: null,
  value: null,
  name: null,
  onChange: () => {},
}

export default DateInput
