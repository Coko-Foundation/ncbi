import React from 'react'
import { Table, AutoSizer } from 'react-virtualized'
import styled from 'styled-components'
import 'react-virtualized/styles.css'

import { th } from '@pubsweet/ui-toolkit'

const TableWrapper = styled.div`
  .ReactVirtualized__Table {
    background-color: ${th('colorBackground')};
    color: ${th('colorText')};
    font-family: ${th('fontReading')};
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

// eslint-disable-next-line react/prop-types
const VirtualizedTable = ({ rows, registerChild, ...props }) => (
  <TableWrapper>
    <AutoSizer disableHeight>
      {({ width }) => (
        <Table
          ref={registerChild}
          rowGetter={({ index }) => rows[index]}
          width={width}
          {...props}
        />
      )}
    </AutoSizer>
  </TableWrapper>
)

export default VirtualizedTable
