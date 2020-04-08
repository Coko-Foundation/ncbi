/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React from 'react'
import Select from 'react-select'
import styled from 'styled-components'

const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: calc(8px * 3);
  label {
    padding-bottom: calc(8px * 3);
  }
`

const StyledSelect = styled(Select)`
  height: calc(8px * 8);
`

const OrganisationInput = ({
  field,
  form: { setFieldValue },
  options,
  getOrganisations,
  ...props
}) => (
  <OrgSelection>
    <label>Select Organization</label>
    <StyledSelect
      cacheOptions
      classNamePrefix="select"
      defaultOptions
      isClearable
      isMulti={props.isMulti}
      name="search"
      onChange={selected => {
        setFieldValue(
          field.name,
          props.isMulti ? selected.map(select => select.value) : selected.value,
        )
      }}
      onInputChange={value =>
        getOrganisations({
          variables: {
            input: {
              skip: 0,
              take: -1,
              search: {
                criteria: [{ field: 'name', operator: { contains: value } }],
              },
            },
          },
        })
      }
      options={options}
    />
  </OrgSelection>
)
export default OrganisationInput
