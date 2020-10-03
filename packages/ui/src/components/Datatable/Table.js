/* eslint-disable no-empty-pattern */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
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
  padding: 0;
  flex: auto;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  .current-page {
    font-size: 12pt;
    vertical-align: middle;
  }
`
const NoData = styled.div`
  margin: 20px;
  text-align: center;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  text-transform: capitalize;
  color: #939393;
`

const TableWrapper = styled.div`
  min-height: 55vh;
  .ReactVirtualized__Table {
    margin-bottom: 20px;
    background-color: ${th('colorBackground')};
    color: ${th('colorText')};
  }

  .ReactVirtualized__Table__headerRow {
    font-family: ${th('fontInterface')};
    font-size: 11pt;
    font-weight: 600;
    text-transform: none;
    border-bottom: 2px solid #212121;
  }
  .ReactVirtualized__Table__headerColumn {
    margin-right: 0;
    margin-left: 0;
    padding-left: calc(${th('gridUnit')} * 2);
  }

  .ReactVirtualized__Table__row :hover {
    cursor: pointer;
    background: #f4f4f4b5;
  }
`

const TableContainer = styled.div`
  margin-top: ${th('gridUnit')};
  .ReactVirtualized__Table__headerColumn,
  .ReactVirtualized__Table__rowColumn {
    width: 100%;
    height: 100%;
    margin: 0;
    border-left: none;
    padding-left: calc(${th('gridUnit')} * 2);
  }
  .ReactVirtualized__Table__rowColumn > div {
    justify-content: left;
  }
  .ReactVirtualized__Table__rowColumn {
    display: flex;
    align-items: center;
  }
  .ReactVirtualized__Table__rowColumn > span {
    padding-left: 0;
  }
  .ReactVirtualized__Table__headerColumn:first-of-type,
  .ReactVirtualized__Table__rowColumn:first-of-type {
    max-width: 52px;
    margin-left: 0;
  }

  .noCells {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1em;
    color: #bdbdbd;
  }

  .ReactVirtualized__Table__row,
  .ReactVirtualized__Table__Grid {
    outline: none;
  }

  .ReactVirtualized__Table__row {
    border-bottom: 1px solid #e4e4e4;
  }
`

// #endregion

const ROW_HEIGHT = 44
const deferredMeasurementCache = new CellMeasurerCache({
  fixedWidth: true,
  minHeight: ROW_HEIGHT,
})

const Table = ({
  query,
  columns,
  infinityScroll,
  target,
  variables: initVariables,
  selectedRows = [],
  setSelectedRows,
  noDataMessage,
  onRowClick,
  onColumnClick,
  dataTable,
  rowStyle,
  queryData,
}) => {
  const [getData, { data, loading, variables }] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  })

  useEffect(() => {
    getData({
      variables: Object.assign({}, variables, initVariables),
    })
  }, [JSON.stringify(initVariables)])

  const root = get(data || dataTable, target) || {
    metadata: { total: 0 },
    results: [],
  }

  const loadedData = root.results.map(row => {
    row.checked = selectedRows.includes(row.id)
    return row
  })
  const count = root.metadata.total
  if (parseInt(count, 10) > 0 && loadedData.length === 0) {
    getData({
      variables: {
        ...variables,
        input: {
          ...variables.input,
          skip: variables.input.skip - variables.input.take,
        },
      },
    })
  }
  return (
    <Root>
      {infinityScroll && (
        <>
          <InfiniteLoader
            isRowLoaded={({ index }) => !!loadedData[index]}
            loadMoreRows={({ startIndex, stopIndex }) => {
              const take = stopIndex - startIndex
              return getData({
                variables: merge(variables, {
                  input: { skip: startIndex, take },
                }),
              })
            }}
            rowCount={count}
            threshold={4}
          >
            {({ onRowsRendered, registerChild }) => (
              <AutoSizer>
                <AutoSizer>
                  {({ width, height }) => (
                    <TableContainer>
                      <Tablet
                        headerHeight={ROW_HEIGHT}
                        height={height}
                        noRowsRenderer={() => (
                          <NoData>
                            {' '}
                            {noDataMessage ||
                              ' No data available in table'}{' '}
                          </NoData>
                        )}
                        onColumnClick={onColumnClick}
                        onRowClick={({ event, index, rowData }) => {
                          onRowClick({
                            data: loadedData,
                            event,
                            index,
                            rowData,
                          })
                        }}
                        rowStyle={rowStyle}
                        // onRowsRendered={props => {
                        //   handleRowsScroll(props)
                        // }}
                        rowCount={loadedData.length}
                        rowGetter={({ index }) => loadedData[index]}
                        rowHeight={
                          deferredMeasurementCache
                            ? deferredMeasurementCache.rowHeight
                            : ROW_HEIGHT
                        }
                        width={width - 2}
                      >
                        {columns.map(column => {
                          const columnProps = calculateColumnProps(
                            loadedData,
                            column,
                          )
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
              </AutoSizer>
            )}
          </InfiniteLoader>
        </>
      )}
      {!infinityScroll && (
        <>
          <TableWrapper>
            <AutoSizer>
              {({ width, height }) => (
                <TableContainer>
                  <Tablet
                    headerHeight={ROW_HEIGHT}
                    height={height}
                    noRowsRenderer={() => (
                      <NoData>
                        {' '}
                        {noDataMessage || ' No data available in table'}{' '}
                      </NoData>
                    )}
                    onColumnClick={onColumnClick}
                    onRowClick={({ event, index, rowData }) => {
                      onRowClick({
                        data: loadedData,
                        event,
                        index,
                        rowData,
                      })
                    }}
                    // onRowsRendered={props => {
                    //   handleRowsScroll(props)
                    // }}
                    rowStyle={rowStyle}
                    rowCount={loadedData.length}
                    rowGetter={({ index }) => loadedData[index]}
                    rowHeight={
                      deferredMeasurementCache
                        ? deferredMeasurementCache.rowHeight
                        : ROW_HEIGHT
                    }
                    width={width - 2}
                  >
                    {columns.map(column => {
                      const columnProps = calculateColumnProps(
                        loadedData,
                        column,
                      )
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
          {/* <Pagination
            currentPage={
              variables ? variables.input.skip / variables.input.take + 1 : 1
            }
            key="pagination"
            onPageChanged={pagination => {
              const { currentPage } = pagination
              setSelectedRows([])
              const variable = variables || initVariables
              getData({
                variables: merge(variable, {
                  input: {
                    skip:
                      variable.input.take * currentPage - variable.input.take,
                    take: variable.input.take,
                  },
                }),
              })
            }}
            pageLimit={
              variables
                ? parseInt(variables.input.take, 10)
                : parseInt(initVariables.input.take, 10)
            }
            pageNeighbours={1}
            totalRecords={parseInt(count, 10)}
          /> */}
        </>
      )}
    </Root>
  )
}

export default Table
