import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'

import { TextField } from '@pubsweet/ui'

const StyledTextField = styled(TextField)`
  display: inline-flex;
  margin-bottom: 0;
  width: 400px;
`

const Search = ({ triggerSearch, value, className }) => {
  const [textSearch, setTextSearch] = useState(value || '')

  useEffect(() => {
    setTextSearch(value)

    triggerSearch(value)
  }, [value])

  const handleChange = e => {
    const val = e.target.value
    setTextSearch(val)

    triggerSearch(val)
  }

  return (
    <StyledTextField
      className={className}
      onChange={handleChange}
      placeholder="Search"
      value={textSearch}
    />
  )
}

Search.propTypes = {
  /** Expands accordion content */
  triggerSearch: PropTypes.func,
  value: PropTypes.string,
}

Search.defaultProps = {
  triggerSearch: e => {
    // eslint-disable-next-line no-console
    console.log(e)
  },
  value: '',
}

export default Search
