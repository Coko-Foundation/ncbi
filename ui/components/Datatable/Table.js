/* eslint-disable no-empty-pattern */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect, useState } from 'react'
import merge from 'deepmerge'
import { useLazyQuery } from '@apollo/client'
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

import { clone, get, uniqueId } from 'lodash'

import styled from 'styled-components'

import { calculateColumnProps } from './utils'
import CellMeasurer from './CellMeasurer'
import Pagination from './Pagination'
import useCustomQuery from '../../common/useCustomQuery'

// #region styled-components
const Root = styled.div`
  display: flex;
  flex: auto;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  padding: 0;

  .current-page {
    font-size: 12pt;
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
  min-height: 70vh;
  overflow-y: hidden;

  .ReactVirtualized__Table {
    background-color: ${th('colorBackground')};
    color: ${th('colorText')};
    margin-bottom: 20px;
  }

  .ReactVirtualized__Table__headerRow {
    border-bottom: 1px solid #212121;
    font-family: ${th('fontInterface')};
    font-size: 11pt;
    font-weight: 600;
    text-transform: none;
  }

  .ReactVirtualized__Table__headerColumn {
    margin-left: 0;
    margin-right: 0;
    padding-left: calc(${th('gridUnit')} * 2);
  }

  .ReactVirtualized__Table__row {
    border-bottom: 1px solid #eee;
  }

  .ReactVirtualized__Table__row :hover {
    background: #f4f4f4b5;
    cursor: pointer;
  }
`

const TableContainer = styled.div`
  margin-top: ${th('gridUnit')};

  .ReactVirtualized__Table__headerColumn,
  .ReactVirtualized__Table__rowColumn {
    border-left: none;
    height: 100%;
    margin: 0;
    padding-left: calc(${th('gridUnit')} * 2);
    width: 100%;
  }

  .ReactVirtualized__Table__rowColumn > div {
    justify-content: left;
  }

  .ReactVirtualized__Table__rowColumn {
    align-items: center;
    display: flex;
  }

  .ReactVirtualized__Table__rowColumn > span {
    padding-left: 0;
  }

  .ReactVirtualized__Table__headerColumn:first-of-type,
  .ReactVirtualized__Table__rowColumn:first-of-type {
    margin-left: 0;
    max-width: 52px;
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
  columns,
  infinityScroll,
  selectedRows,
  noDataMessage,
  onRowClick,
  onColumnClick,
  rowStyle,
  mergeDataVariables,
  loadedData,
  count,
}) => (
  <Root>
    {infinityScroll && (
      <>
        <InfiniteLoader
          isRowLoaded={({ index }) => !!loadedData[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            const take = stopIndex - startIndex
            return mergeDataVariables({ input: { skip: startIndex, take } })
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
                      rowCount={loadedData.length}
                      rowGetter={({ index }) => loadedData[index]}
                      rowHeight={
                        deferredMeasurementCache
                          ? deferredMeasurementCache.rowHeight
                          : ROW_HEIGHT
                      }
                      rowStyle={rowStyle}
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

                        return (
                          <Column key={uniqueId('column-')} {...columnProps} />
                        )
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
                  rowCount={loadedData.length}
                  rowGetter={({ index }) => loadedData[index]}
                  rowHeight={
                    deferredMeasurementCache
                      ? deferredMeasurementCache.rowHeight
                      : ROW_HEIGHT
                  }
                  rowStyle={rowStyle}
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

                    return <Column key={uniqueId('column-')} {...columnProps} />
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

export default Table
