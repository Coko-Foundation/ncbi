import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'

import { TextField } from '@pubsweet/ui'

const StyledTextField = styled(TextField)`
  display: inline-flex;
  margin-bottom: 0;
  width: 400px;
`

const Search = ({
  triggerSearch,
  className,
  onCustomSearchChange,
  customSearchValue,
  value,
}) => {
  const [textSearch, setTextSearch] = useState(value)

  const handleChange = e => {
    const val = e.target.value
    setTextSearch(val)

    triggerSearch(val)
  }

  useEffect(() => {
    if (value === '' && value !== textSearch) {
      setTextSearch('')
    }
  }, [value])

  return (
    <StyledTextField
      className={className}
      onChange={onCustomSearchChange || handleChange}
      placeholder="Search"
      value={customSearchValue || textSearch}
    />
  )
}

Search.propTypes = {
  /** Expands accordion content */
  triggerSearch: PropTypes.func,
  onCustomSearchChange: PropTypes.func,
  customSearchValue: PropTypes.string,
  value: PropTypes.string,
}

Search.defaultProps = {
  triggerSearch: () => {},
  onCustomSearchChange: null,
  customSearchValue: null,
  value: '',
}

export default Search
