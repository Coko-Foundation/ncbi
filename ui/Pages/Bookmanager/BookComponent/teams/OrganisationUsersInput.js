/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React from 'react'
import Select from 'react-select'
import styled from 'styled-components'

const Root = styled.div``

const StyledSelect = styled(Select)`
  /* height: calc(8px * 8); */
  width: 550px;
  margin-right: 10px;
`

const OrganisationInput = ({
  field,
  form: { setFieldValue, validateField, touched, setTouched },
  query,
  variables,
  mappings = false,
  isMulti = false,
  placeholder = '',
  onChange,
  options,
}) => (
  <Root>
    <label />
    <StyledSelect
      cacheOptions
      className="basic-single"
      classNamePrefix="select"
      defaultOptions
      isMulti={isMulti}
      name="search"
      onChange={onChange}
      onMenuClose={() => {
        setTouched({ ...touched, organisationId: true })
        validateField(field.name)
      }}
      options={options}
      placeholder={placeholder}
    />
  </Root>
)
export default OrganisationInput
