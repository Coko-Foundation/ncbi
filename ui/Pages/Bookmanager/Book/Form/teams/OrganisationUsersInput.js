/* eslint-disable sort-keys */
/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import Select from 'react-select'
import styled from 'styled-components'
import { useLazyQuery } from '@apollo/client'

const Root = styled.div``

const StyledSelect = styled(Select)`
  height: calc(8px * 8);
  margin-right: 10px;
  width: 550px;
`

const defaultMapping = data => data

const OrganisationInput = ({
  field,
  form: { setFieldValue, validateField, touched, setTouched },
  query,
  variables,
  mappings = false,
  isMulti = false,
  placeholder = '',
  onChange,
}) => {
  const [getData, { data, variables: queryVariables }] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
  })

  useEffect(() => {
    getData({
      variables,
    })
  }, [])

  return (
    <Root>
      <label />
      <StyledSelect
        cacheOptions
        className="select-username"
        classNamePrefix="select"
        defaultOptions
        isMulti={isMulti}
        name="search"
        onChange={onChange}
        onInputChange={value => {
          getData({
            variables: {
              id: queryVariables.id,
              input: {
                ...queryVariables.input,
                search: {
                  criteria: [
                    { field: 'username', operator: { contains: value } },
                  ],
                },
              },
            },
          })
        }}
        onMenuClose={() => {
          setTouched({ ...touched, organisationId: true })
          validateField(field.name)
        }}
        options={mappings ? mappings(data) : defaultMapping(data)}
        placeholder={placeholder}
      />
    </Root>
  )
}
export default OrganisationInput
