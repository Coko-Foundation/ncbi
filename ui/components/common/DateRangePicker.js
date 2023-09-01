import React, { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

import Button from './Button'

const Wrapper = styled.div`
  position: relative;
`

const StyledButton = styled(Button)`
  align-items: center;
  background-color: ${({ selected }) => (selected ? '#eaf3ff' : 'transparent')};
  border: 1px solid #aeb0b5;
  color: #898a8c;
  display: flex;
  margin: 0;

  &:hover {
    background: ${({ selected }) => (selected ? '#eaf3ff' : 'transparent')};
  }
`

const DatePickerWrapper = styled.div`
  position: absolute;
  z-index: 1000;
`

const DateRangePicker = ({ label, onChange, ...props }) => {
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [isDatepickerOpen, setIsDatePickerOpen] = useState(false)

  const wrapperRef = useRef(null)

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const toggleDatepicker = () => {
    setIsDatePickerOpen(!isDatepickerOpen)
  }

  const handleClickOutside = event => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
      setIsDatePickerOpen(false)
    }
  }

  const handleDateChange = date => {
    if (!startDate && !endDate) {
      setStartDate(date)
      onChange([date, null])
    } else if (startDate && !endDate) {
      setEndDate(date)
      onChange([startDate, date])
    }

    if (startDate && endDate) {
      setStartDate(date)
      setEndDate(null)
      onChange([date, null])
    }
  }

  return (
    <Wrapper ref={wrapperRef}>
      <StyledButton
        onClick={toggleDatepicker}
        outlined
        selected={startDate || endDate}
        status="primary"
      >
        {label}
      </StyledButton>
      {isDatepickerOpen && (
        <DatePickerWrapper>
          <DatePicker
            dateFormat="yyyy-mm-dd"
            endDate={endDate}
            inline
            onChange={handleDateChange}
            selected={startDate}
            selectsRange
            startDate={startDate}
            {...props}
          />
        </DatePickerWrapper>
      )}
    </Wrapper>
  )
}

DateRangePicker.propTypes = {
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string.isRequired,
}

export default DateRangePicker
