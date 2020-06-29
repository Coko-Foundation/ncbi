/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable arrow-body-style */
/* eslint-disable react/prop-types */
import React from 'react'
import Select from 'react-select'
import styled from 'styled-components'

const Root = styled.div``

const StyledSelect = styled(Select)`
  width: 500px;
  margin-right: 10px;
`

const RolesInput = ({
  isMulti = false,
  placeholder = 'Roles',
  onChange,
  options,
  ...props
}) => {
  const styles = {
    multiValue: (base, state) => {
      return state.data.isFixed ? { ...base, backgroundColor: 'gray' } : base
    },
    multiValueLabel: (base, state) => {
      return state.data.isFixed
        ? { ...base, fontWeight: 'bold', color: 'white', paddingRight: 6 }
        : base
    },
    multiValueRemove: (base, state) => {
      return state.data.isFixed ? { ...base, display: 'none' } : base
    },
  }

  return (
    <Root>
      <label />
      <StyledSelect
        {...props}
        cacheOptions
        className="basic-single"
        classNamePrefix="select"
        defaultOptions
        isClearable={false}
        isMulti={isMulti}
        menuPortalTarget={document.body}
        name="search"
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        styles={styles}
      />
    </Root>
  )
}

export default RolesInput
