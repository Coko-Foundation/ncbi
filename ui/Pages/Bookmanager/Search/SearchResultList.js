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
  font-size: 12px;
`

const ResultSorting = styled.span`
  color: ${th('colorBorder')};
  font-size: 12px;
`

const NotificationText = styled.div`
  color: ${th('colorBorder')};
  font-size: 12px;
  margin-right: 10px;
  margin-top: 5px;
  text-align: left;
`

const SearchResultWrapper = styled.div`
  padding: 0 ${grid(1)};
`

const mapSortByLabel = {
  updatedAt: 'most recently updated',
}

const FilterNotification = styled.div`
  color: ${th('colorBorder')};
  font-size: 12px;
  margin-top: 5px;
  text-align: left;

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    margin-top: ${grid(0.5)};
  }

  li::before {
    content: '•';
    margin-right: ${grid(0.5)};
  }
`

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
    onClickResult,
  } = props

  const filters = [
    'Status in new book, processing',
    'Division in body',
    // Add more filters here if needed
  ]

  const getDivisionLabel = divName => {
    const divNameParts = divName.replace(/([a-z0-9])([A-Z])/g, '$1 $2')

    return divNameParts[0].toUpperCase() + divNameParts.slice(1)
  }

  return loading ? (
    <div>Loading...</div>
  ) : (
    <SearchResultWrapper>
      <NotificationText>You are seeing search results</NotificationText>
      <FilterNotification>
        Filtered by:
        <ul>
          {filters.map(filter => (
            <li key={filter}>{filter}</li>
          ))}
        </ul>
      </FilterNotification>
      <Header>
        {totalResults > 0 ? (
          <ResultSummary>
            Showing results {startIndex}-{endIndex} of {totalResults}
          </ResultSummary>
        ) : (
          <ResultSummary>No results found</ResultSummary>
        )}
        <ResultSorting>Sorted by {mapSortByLabel[sortOrder]}</ResultSorting>
      </Header>
      {searchResults.map(result => (
        <SearchResultRow
          divisionName={getDivisionLabel(result.divisionName)}
          key={result.id}
          onRowClick={onClickResult}
          row={result}
          selectedRows={selectedRows}
          setSelectedRows={setSelectedRows}
        />
      ))}
    </SearchResultWrapper>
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
  sortOrder: PropTypes.string.isRequired,
  onClickResult: PropTypes.func.isRequired,
}

export default SearchResultList
