import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { grid, th } from '@pubsweet/ui-toolkit'

import SearchResultRow from './SearchResultRow'
import UINote from '../../../components/common/Note'
import UISpinner from '../../../components/common/Spinner'

// #region styled
const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const HeaderWrapper = styled.div``

const List = styled.div`
  flex-grow: 1;
  overflow-y: auto;
`

const Header = styled.div`
  border-bottom: 1px solid ${th('colorBorder')};
  display: flex;
  margin-bottom: ${grid(1)};
  padding: ${grid(1)} ${grid(2)};
`

const ResultSummary = styled.span`
  flex-grow: 1;
  font-size: ${th('fontSizeBaseSmall')};
`

const ResultSorting = styled.span`
  font-size: ${th('fontSizeBaseSmall')};
`

const Note = styled(UINote)`
  display: flex;
  font-size: ${th('fontSizeBase')};
  justify-content: center;
  margin: ${grid(1)};
  padding: ${grid(1)};
`

const Spinner = styled(UISpinner)`
  height: 100%;
`

const mapSortByLabel = {
  updatedAt: 'Most Recently Updated',
}

const Empty = styled.div`
  font-weight: bold;
  margin: 0 auto;
  padding: ${grid(4)};
`
// #endregion styled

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

  const getDivisionLabel = divName => {
    const divNameParts = divName.replace(/([a-z0-9])([A-Z])/g, '$1 $2')

    return divNameParts[0].toUpperCase() + divNameParts.slice(1)
  }

  if (loading) return <Spinner label="Searching..." pageLoader />

  return (
    <Wrapper>
      <HeaderWrapper>
        <Note compact content="You are seeing search results" />
        <Header>
          <ResultSummary>
            Showing results: {startIndex}-{endIndex} of {totalResults}
          </ResultSummary>
          <ResultSorting>Sorted by: {mapSortByLabel[sortOrder]}</ResultSorting>
        </Header>
      </HeaderWrapper>

      {totalResults === 0 && (
        <Empty>There were no results for your query</Empty>
      )}

      {totalResults > 0 && (
        <List>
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
        </List>
      )}
    </Wrapper>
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
