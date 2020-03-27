/* eslint-disable react/prop-types */
import React from 'react'
import { Column } from 'react-virtualized'
import VirtualizedTable from './VirtualizedTable'
import { calculateColumnProps } from './utils'

const DataTable = ({
  headerHeight,
  height,
  rowHeight,
  onRowsRendered,
  registerChild,
  columns,
  state,
  setState,
  noRowsRenderer,
}) => (
  <>
    <VirtualizedTable
      headerHeight={headerHeight}
      height={height}
      onRowsRendered={onRowsRendered}
      registerChild={registerChild}
      rowCount={state.loadedData.length}
      rowGetter={({ index }) => state.loadedData[index]}
      rowHeight={rowHeight}
      rows={state.loadedData}
      noRowsRenderer={noRowsRenderer}
    >
      {columns.map(column => (
        <Column {...calculateColumnProps(state, setState, column)} />
      ))}
    </VirtualizedTable>
  </>
)

export default DataTable
