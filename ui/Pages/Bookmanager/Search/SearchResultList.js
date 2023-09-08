import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { grid, th } from '@pubsweet/ui-toolkit'
import SearchResultRow from './SearchResultRow'
import UINote from '../../../components/common/Note'
import UISpinner from '../../../components/common/Spinner'
import FilterSummary from './FilterSummary'
import { Checkbox } from '../../../components'

// #region styled
const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const HeaderWrapper = styled.div`
  border-bottom: 1px solid ${th('colorBorder')};
`

const List = styled.div`
  flex-grow: 1;
  overflow-y: auto;
`

const Header = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: ${grid(1)};
  padding: ${grid(1)} ${grid(2)};
`

const ResultSummary = styled.span`
  font-size: ${th('fontSizeBaseSmall')};
  font-style: italic;
  width: 50%;
`

const ResultSorting = styled.span`
  font-size: ${th('fontSizeBaseSmall')};
  text-align: right;
  width: 50%;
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
  updated: 'most recently updated',
}

const Empty = styled.div`
  font-weight: bold;
  margin: 0 auto;
  padding: ${grid(4)};
`
// #endregion styled

const StyledFilterSummary = styled(FilterSummary)`
  font-size: ${th('fontSizeBaseSmall')};
`

const StyledCheckbox = styled(Checkbox)`
  padding-left: 16px;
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
    onClickResult,
    divisions,
    queryParams,
  } = props

  const [selectAllChecked, setSelectAllChecked] = useState(false)

  const getDivisionLabel = divisionId => {
    const division = divisions.find(div => div.id === divisionId)

    const divNameParts = division.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')

    return divNameParts[0].toUpperCase() + divNameParts.slice(1)
  }

  const {
    field: [sortField],
    // direction: sortOrder,
  } = queryParams.sort

  if (loading) return <Spinner label="Searching..." pageLoader />

  const onClickSelectAll = () => {
    setSelectAllChecked(!selectAllChecked)

    if (!selectAllChecked) {
      setSelectedRows(searchResults)
    } else {
      setSelectedRows([])
    }
  }

  return (
    <Wrapper>
      <HeaderWrapper>
        <Note compact content="You are seeing search results" />
        <Header>
          <ResultSummary>
            Showing results {startIndex}-{endIndex} of {totalResults}
          </ResultSummary>
          <ResultSorting>Sorted by {mapSortByLabel[sortField]}</ResultSorting>
          <div>
            {queryParams.filters.length > 0 ? (
              <StyledFilterSummary filters={queryParams.filters} />
            ) : null}
          </div>
        </Header>
        <StyledCheckbox
          checked={selectAllChecked}
          label="Select all"
          name="selectAll"
          onClick={onClickSelectAll}
        />
      </HeaderWrapper>

      {totalResults === 0 && (
        <Empty>There were no results for your query</Empty>
      )}

      {totalResults > 0 && (
        <List>
          {searchResults.map(result => (
            <SearchResultRow
              divisionName={getDivisionLabel(result.divisionId)}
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
  onClickResult: PropTypes.func.isRequired,
  divisions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  queryParams: PropTypes.shape({
    filters: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        value: PropTypes.oneOfType([
          PropTypes.shape({
            value: PropTypes.string.isRequired,
            label: PropTypes.string.isRequired,
          }),
          PropTypes.arrayOf(
            PropTypes.shape({
              value: PropTypes.string.isRequired,
              label: PropTypes.string.isRequired,
            }),
          ),
        ]).isRequired,
      }),
    ),
    sort: PropTypes.shape({
      field: PropTypes.arrayOf(PropTypes.string),
      direction: PropTypes.string,
    }),
  }),
}

SearchResultList.defaultProps = {
  queryParams: { filters: [] }, // Default value for queryParams
}

export default SearchResultList
