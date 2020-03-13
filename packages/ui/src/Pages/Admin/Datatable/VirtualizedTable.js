/* eslint-disable react/prop-types */
import React from 'react'
import { Table, AutoSizer, ColumnSizer } from 'react-virtualized'
import styled from 'styled-components'
import 'react-virtualized/styles.css'

import { th } from '@pubsweet/ui-toolkit'

const TableWrapper = styled.div`
  .ReactVirtualized__Table {
    background-color: ${th('colorBackground')};
    color: ${th('colorText')};
    font-family: ${th('fontReading')};
    display: 'flex';
  }

  .ReactVirtualized__Table__Grid {
    outline: none;
  }

  .ReactVirtualized__Table__headerColumn {
    border-bottom: 2px solid #eee;
    margin-right: 0;
  }

  .ReactVirtualized__Table__headerRow {
    /* border: 1px solid gray; */
  }

  .ReactVirtualized__Table__row {
    border-bottom: 1px solid #eee;
  }

  .ReactVirtualized__Table__rowColumn {
  }
  .ReactVirtualized__Table__sortableHeaderColumn {
  }

  .ReactVirtualized__Table__sortableHeaderIcon {
  }
`

const TableContainer = styled.div`
  margin-top: 15px;
  border: 1px solid #e0e0e0;
  .ReactVirtualized__Table__headerColumn,
  .ReactVirtualized__Table__rowColumn {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    padding: 0 0.5em;
  }
  .ReactVirtualized__Table__rowColumn {
    border-left: none;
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
`

const VirtualizedTable = ({
  rows,
  registerChild,
  columnCount,
  columnMaxWidth,
  columnMinWidth,
  ...props
}) => (
  <TableWrapper>
    <AutoSizer disableHeight>
      {({ width }) => (
        <ColumnSizer
          columnCount={columnCount}
          columnMaxWidth={columnMaxWidth}
          columnMinWidth={columnMinWidth}
          key="GridColumnSizer"
          width={width}
        >
          {({ adjustedWidth, columnWidth }) => (
            <TableContainer
              style={{
                height: 50,
                width: adjustedWidth,
              }}
            >
              <Table
                ref={registerChild}
                rowGetter={({ index }) => rows[index]}
                width={width}
                {...props}
              />
            </TableContainer>
          )}
        </ColumnSizer>
      )}
    </AutoSizer>
  </TableWrapper>
)

export default VirtualizedTable
