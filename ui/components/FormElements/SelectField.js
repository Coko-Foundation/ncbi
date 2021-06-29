/* eslint-disable react/prop-types */
import React from 'react'
import Select from 'react-select'

const customStyles = {
  control: (provided, state) => ({
    ...provided,
    border: '1px solid #aeb0b5',
    borderRadius: '2px',
    boxShadow: '0px 0px 4px rgba(0, 0, 0, 0.25)',
  }),
  dropdownIndicator: (provided, state) => ({
    ...provided,
    border: 'none',
  }),
  indicatorSeparator: (provided, state) => ({
    ...provided,
    display: 'none',
  }),
  menu: (provided, state) => ({
    ...provided,
    border: '1px solid #aeb0b5',
    borderRadius: '2px',
    boxShadow: '0px 0px 4px rgba(0, 0, 0, 0.25)',
    boxSizing: 'border-box',
    marginTop: '6px',
  }),
  menuList: (provided, state) => ({
    ...provided,
    padding: 0,
  }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => ({
    ...styles,
    backgroundColor: isFocused || isSelected ? '#d2dde9' : 'transparent',
    borderBottom: '1px solid #aeb0b5',
    color: '#212121',
    paddingLeft: '24px',
    textAlign: 'start',
  }),
}

const SelectField = ({ children, ...props }) => (
  <Select styles={customStyles} {...props}>
    {children}
  </Select>
)

export default SelectField
