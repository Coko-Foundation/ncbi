import React, { useState } from 'react'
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
}) => {
  const [textSearch, setTextSearch] = useState('')

  const handleChange = e => {
    const val = e.target.value
    setTextSearch(val)

    triggerSearch(val)
  }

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
}

Search.defaultProps = {
  triggerSearch: () => {},
  onCustomSearchChange: null,
  customSearchValue: null,
}

export default Search
