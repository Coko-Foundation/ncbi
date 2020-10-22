/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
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
}) => (
  <Root>
    <label />
    <StyledSelect
      {...props}
      cacheOptions
      className={`select-user-role-${props.classAdd}`}
      classNamePrefix="select"
      defaultOptions
      isClearable={false}
      isMulti={isMulti}
      menuPortalTarget={document.body}
      name="search"
      onChange={onChange}
      options={options}
      placeholder={placeholder}
    />
  </Root>
)

export default RolesInput
