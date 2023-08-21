import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { grid, th } from '@pubsweet/ui-toolkit'
import SearchResultRow from './SearchResultRow'

const Header = styled.div`
  display: flex;
  margin-bottom: ${grid(1)};
  padding: ${grid(1)} 0;
`

const ResultSummary = styled.span`
  color: ${th('colorBorder')};
  flex-grow: 1;
`

const ResultSorting = styled.span`
  color: ${th('colorBorder')};
`

const mapSortByLabel = {
  updatedAt: 'Most Recently Updated',
}

const SearchResultList = props => {
  const {
    selectedRows,
    setSelectedRows,
    loading,
    searchResults,
    startIndex,
    endIndex,
    totalResults,
    sortOrder,
  } = props

  return loading ? (
    <div>Loading...</div>
  ) : (
    <>
      <Header>
        {totalResults > 0 ? (
          <ResultSummary>
            Showing results: {startIndex}-{endIndex} of {totalResults}
          </ResultSummary>
        ) : (
          <ResultSummary>No results found</ResultSummary>
        )}
        <ResultSorting>Sorted by: {mapSortByLabel[sortOrder]}</ResultSorting>
      </Header>
      {searchResults.map(result => (
        <SearchResultRow
          key={result.id}
          row={result}
          selectedRows={selectedRows}
          setSelectedRows={setSelectedRows}
        />
      ))}
    </>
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
  startIndex: PropTypes.number.isRequired,
  endIndex: PropTypes.number.isRequired,
  totalResults: PropTypes.number.isRequired,
  sortOrder: PropTypes.number.isRequired,
}

export default SearchResultList
