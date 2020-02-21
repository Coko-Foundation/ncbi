import React from 'react'
import { Table, AutoSizer } from 'react-virtualized'
import styled from 'styled-components'
import 'react-virtualized/styles.css'

const Wrapper = styled.div`
  height: 100px;
  min-height: 10px;
  max-height: 1400px;
`
const TableWrapper = styled.div`
  .ReactVirtualized__Table {
  }

  .ReactVirtualized__Table__Grid {
    outline: none;
  }

  .ReactVirtualized__Table__headerColumn {
    /* color: red; */
  }

  .ReactVirtualized__Table__headerRow {
    /* border: 1px solid gray; */
  }

  .ReactVirtualized__Table__row {
    background: papayawhip;
    border-right: 1px solid gray;
    border-left: 1px solid gray;
    border-bottom: 1px solid gray;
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
    <Wrapper>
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
    </Wrapper>
  </TableWrapper>
)

export default VirtualizedTable
