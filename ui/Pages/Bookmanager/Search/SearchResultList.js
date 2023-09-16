import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { grid, th } from '@pubsweet/ui-toolkit'

import UINote from '../../../components/common/Note'
import UISpinner from '../../../components/common/Spinner'
import FilterSummary from './FilterSummary'
import { Checkbox } from '../../../components'
import Tree from '../Tree'
import transformData from '../transformData'

// #region styled
const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const HeaderWrapper = styled.div`
  border-bottom: 1px solid ${th('colorBorder')};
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

const StyledFilterSummary = styled(FilterSummary)`
  font-size: ${th('fontSizeBaseSmall')};
`

const StyledCheckbox = styled(Checkbox)`
  padding-left: 16px;
`
// #endregion styled

const gatherKeys = data => {
  return data.reduce((accumulated, current) => {
    let newKeys = [current.key]

    if (current.children && current.children.length > 0) {
      newKeys = [...newKeys, ...gatherKeys(current.children)]
    }

    return [...accumulated, ...newKeys]
  }, [])
}

const SearchResultList = props => {
  const {
    book,
    endIndex,
    loading,
    organizationId,
    queryParams,
    searchResults,
    selectedRows,
    setSelectedRows,
    startIndex,
    totalResults,
  } = props

  const [selectAllChecked, setSelectAllChecked] = useState(false)

  const {
    field: [sortField],
    // direction: sortOrder,
  } = queryParams.sort

  if (loading) return <Spinner label="Searching..." pageLoader />

  const onClickSelectAll = () => {
    // Toggle the selectAllChecked state and update selectedRows accordingly.
    const newSelectAllChecked = !selectAllChecked
    setSelectAllChecked(newSelectAllChecked)

    if (newSelectAllChecked) {
      setSelectedRows(searchResults)
    } else {
      setSelectedRows([])
    }
  }

  const handleCheck = nodes => {
    setSelectedRows(nodes)
  }

  const data = transformData(searchResults, 0, null, book, organizationId)

  let checkedKeys = []

  if (selectAllChecked) {
    checkedKeys = gatherKeys(data)
  } else {
    checkedKeys = selectedRows.map(row => row.key)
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

      <Tree
        canDrag={false}
        checkedKeys={checkedKeys}
        data={data}
        maxNestingLevel={1}
        onCheck={handleCheck}
      />
    </Wrapper>
  )
}

SearchResultList.propTypes = {
  book: PropTypes.shape({
    id: PropTypes.string.isRequired, // You might need to adjust this based on the actual structure of 'book'
    settings: PropTypes.shape({
      toc: PropTypes.shape({
        order_chapters_by: PropTypes.string,
      }),
    }),
  }).isRequired,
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
  organizationId: PropTypes.string.isRequired,
}

SearchResultList.defaultProps = {
  queryParams: { filters: [] }, // Default value for queryParams
}

export default SearchResultList
