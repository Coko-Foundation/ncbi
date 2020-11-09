/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable no-empty-pattern */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
/* stylelint-disable declaration-no-important */
import React, { useEffect, useState } from 'react'
import merge from 'deepmerge'
import { useLazyQuery } from '@apollo/react-hooks'
import { th } from '@pubsweet/ui-toolkit'
import {
  InfiniteLoader,
  SortDirection,
  Table as Tablet,
  AutoSizer,
  Column,
  CellMeasurerCache,
} from 'react-virtualized'
import 'react-virtualized/styles.css'

import { get, clone } from 'lodash'

import styled from 'styled-components'

import { calculateColumnProps } from './utils'
import CellMeasurer from './CellMeasurer'
import Pagination from './Pagination'

// #region styled-components
const Root = styled.div`
  display: flex;
  flex: auto;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};

  .current-page {
    font-size: 1.5rem;
    vertical-align: middle;
  }
`
const NoData = styled.div`
  color: #939393;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  margin: 20px;
  text-align: center;
  text-transform: capitalize;
`

const TableWrapper = styled.div`
  height: ${props => props.minHeight}px;
  min-height: ${props => props.minHeight}px;

  .ReactVirtualized__Table {
    background-color: ${th('colorBackground')};
    color: ${th('colorText')};
    display: 'flex';
    font-family: ${th('fontReading')};
    margin-bottom: 20px;
  }

  .ReactVirtualized__Table__headerColumn {
    border-bottom: 2px solid #eee;
    font-family: ${th('fontInterface')};
    font-size: ${th('fontSizeBase')};
    justify-content: left !important;
    margin-right: 0;
  }

  .ReactVirtualized__Table__rowColumn {
    font-family: ${th('fontInterface')};
    font-size: ${th('fontSizeBase')};
    justify-content: left !important;
  }
  .ReactVirtualized__Table__row :hover {
    background: #f4f4f4b5;
    cursor: pointer;
  }
`

const TableContainer = styled.div`
  margin-top: 15px;
  /* border: 1px solid #e0e0e0; */
  .ReactVirtualized__Table__headerColumn,
  .ReactVirtualized__Table__rowColumn {
    align-items: center;
    display: flex;
    flex-direction: row;
    font-family: ${th('fontInterface')};
    font-size: ${th('fontSizeBase')};
    height: 100%;
    justify-content: center;
    margin: 0;
    padding: 0 0.5em;
    width: 100%;
  }

  .ReactVirtualized__Table__rowColumn {
    border-left: none;
  }

  .ReactVirtualized__Grid__innerScrollContainer {
    height: 100% !important;

    .ReactVirtualized__Table__row {
      &:nth-child(1) {
        font-weight: ${props => (props.highlightFirstRow ? 'bold' : '')};
      }
    }
  }

  .noCells {
    align-items: center;
    bottom: 0;
    color: #bdbdbd;
    display: flex;
    font-size: 1em;
    justify-content: center;
    left: 0;
    position: absolute;
    right: 0;
    top: 0;
  }

  .ReactVirtualized__Table__headerColumn {
    min-height: 27px !important;
  }

  .ReactVirtualized__Table__Grid {
    min-height: 50px;
  }

  .ReactVirtualized__Table__row,
  .ReactVirtualized__Table__Grid {
    outline: none;
  }

  .ReactVirtualized__Table__row :hover {
    background: #f4f4f4b5;
    cursor: pointer;
  }
`

// #endregion
let columnField = ''
const Table = ({
  query,
  columns,
  infinityScroll,
  target,
  variables: initVariables,
  selectedRows,
  setSelectedRows,
  noDataMessage,
  onRowClick,
  onColumnClick,
  dataTable,
  rowHeight = 80,
  headerHeight = 80,
  rowRenderer,
  highlightFirstRow,
}) => {
  const deferredMeasurementCache = new CellMeasurerCache({
    fixedWidth: true,
    minHeight: rowHeight,
  })

  const loadedData = dataTable.map(row => {
    row.checked = (selectedRows || []).includes(row.id)
    return row
  })

  return (
    <Root>
      <TableWrapper
        minHeight={
          parseInt(rowHeight, 10) + loadedData.length * parseInt(rowHeight, 10)
        }
      >
        <AutoSizer>
          {({ width, height }) => (
            <TableContainer highlightFirstRow={highlightFirstRow}>
              <Tablet
                headerHeight={headerHeight}
                // height={height}
                height={
                  parseInt(rowHeight, 10) +
                  loadedData.length * parseInt(rowHeight, 10)
                }
                noRowsRenderer={() => (
                  <NoData>
                    {noDataMessage || ' No data available in table'}{' '}
                  </NoData>
                )}
                onColumnClick={props => {
                  columnField = props.dataKey
                  if (onColumnClick) {
                    onColumnClick({
                      data: loadedData,
                      ...props,
                    })
                  }
                }}
                onRowClick={props => {
                  if (onRowClick) {
                    onRowClick({
                      columnField,
                      data: loadedData,
                      ...props,
                    })
                  }
                }}
                // onRowsRendered={props => {
                //   handleRowsScroll(props)
                // }}
                rowCount={loadedData.length}
                rowGetter={({ index }) => loadedData[index]}
                rowHeight={
                  deferredMeasurementCache
                    ? deferredMeasurementCache.rowHeight
                    : rowHeight
                }
                rowRenderer={rowRenderer}
                setSelectedRows={setSelectedRows}
                width={width - 2}
              >
                {columns.map(column => {
                  const columnProps = calculateColumnProps(loadedData, column)
                  if (columnProps.dynamicHeight) {
                    columnProps.cellRenderer = CellMeasurer(
                      columnProps.cellRenderer,
                      deferredMeasurementCache,
                    )
                  }

                  return <Column {...columnProps} />
                })}
              </Tablet>
            </TableContainer>
          )}
        </AutoSizer>
      </TableWrapper>
    </Root>
  )
}

export default Table
