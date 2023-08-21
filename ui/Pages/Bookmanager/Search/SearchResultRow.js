import React from 'react'
import PropTypes from 'prop-types'
import Row from './Row'

const SearchResultRow = props => {
  const { selectedRows, setSelectedRows, row } = props

  const check = selectedItem => {
    setSelectedRows([...selectedRows, selectedItem])
  }

  const unCheck = selectedItem => {
    const selectedRowsClone = [...selectedRows]

    selectedRowsClone.splice(
      selectedRows.findIndex(x => x.id === selectedItem.id),
      1,
    )

    setSelectedRows(selectedRowsClone)
  }

  const rowProps = {
    row,
    check,
    unCheck,
    selectedRows,
  }

  return <Row {...rowProps} />
}

SearchResultRow.propTypes = {
  selectedRows: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
    }),
  ).isRequired,
  setSelectedRows: PropTypes.func.isRequired,
  row: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
}

export default SearchResultRow
