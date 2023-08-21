import React from 'react'
import PropTypes from 'prop-types'
import SearchResultRow from './SearchResultRow'

const SearchResultList = props => {
  const { selectedRows, setSelectedRows, loading, searchResults } = props

  return loading ? (
    <div>Loading...</div>
  ) : (
    searchResults.map(result => (
      <SearchResultRow
        key={result.id}
        row={result}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
      />
    ))
  )
}

SearchResultList.propTypes = {
  selectedRows: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
    }),
  ).isRequired,
  setSelectedRows: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  searchResults: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
    }),
  ).isRequired,
}

export default SearchResultList
