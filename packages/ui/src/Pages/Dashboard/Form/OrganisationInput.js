/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/prop-types */
import React from 'react'
import { Select } from '@pubsweet/ui'
import styled from 'styled-components'

const OrgSelection = styled.div`
  display: flex;
  flex-direction: column;
  /* margin-bottom: calc(8px * 3); */
  label {
    /* padding-bottom: calc(8px * 3); */
  }
`

const StyledSelect = styled(Select)`
  max-height: calc(8px * 8);
`

const OrganisationInput = ({
  field,
  form: { setFieldValue, validateField, touched, setTouched },
  options,
  getOrganisations,
  ...props
}) => (
  <OrgSelection>
    <label>Select organization *</label>
    <StyledSelect
      cacheOptions
      className="basic-single"
      classNamePrefix="select"
      dataTestId="selectOrganization"
      defaultOptions
      isClearable
      isMulti={props.isMulti}
      name="search"
      // eslint-disable-next-line consistent-return
      onChange={selected => {
        if (selected) {
          setFieldValue(
            field.name,
            props.isMulti
              ? selected.map(select => select.value)
              : selected.value,
          )
        } else {
          setFieldValue(field.name, null)
          return null
        }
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
      onMenuClose={() => {
        setTouched({ ...touched, organisationId: true })
        validateField(field.name)
      }}
      options={options}
      placeholder="Type your organization"
    />
  </OrgSelection>
)
export default OrganisationInput
