import React, { Component } from 'react'
import { Icon } from '@pubsweet/ui'
import { Column } from 'react-virtualized'
import styled from 'styled-components'

import VirtualizedTable from './VirtualizedTable'
import Paginator from './Paginator'
import { getRows } from './utils'

const count = 100
const rows = getRows(count)

const Wrapper = styled.div`
  margin: 10px;
`

// eslint-disable-next-line react/prop-types
const CountCell = ({ cellData }) => (
  <div>
    <Icon name="mail" color="green">
      mail
    </Icon>
    {cellData}
  </div>
)

class Datatable extends Component {
  constructor() {
    super()
    this.state = {
      page: 1,
      perPage: 10,
      scrollToIndex: undefined,
    }
    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  handleRowsScroll({ stopIndex }) {
    this.setState(prevState => {
      const page = Math.ceil(stopIndex / prevState.perPage)
      return { page, scrollToIndex: undefined }
    })
  }

  handlePageChange(page) {
    this.setState(prevState => {
      const scrollToIndex = (page - 1) * prevState.perPage
      return { page, scrollToIndex }
    })
  }

  render() {
    // eslint-disable-next-line no-unused-vars
    const { page, perPage, scrollToIndex } = this.state

    const headerHeight = 30
    const rowHeight = 40
    const height = rowHeight * perPage + headerHeight
    const rowCount = rows.length
    const pageCount = Math.ceil(rowCount / perPage)

    return (
      <Wrapper>
        <h1 as="h1">React virtualized table with pagination</h1>
        <p>
          <Paginator
            showStart
            pageCount={pageCount}
            currentPage={page}
            onPageChange={this.handlePageChange}
          />
        </p>
        <VirtualizedTable
          rowHeight={rowHeight}
          headerHeight={headerHeight}
          height={height}
          rowCount={rowCount}
          rows={rows}
          onRowsRendered={this.handleRowsScroll}
          scrollToIndex={scrollToIndex}
          scrollToAlignment="start"
        >
          <Column label="Id" dataKey="id" width={100} />
          <Column label="Name" dataKey="name" width={250} />
          <Column
            label="Count"
            dataKey="count"
            width={100}
            cellRenderer={CountCell}
          />
        </VirtualizedTable>
      </Wrapper>
    )
  }
}

export default Datatable
// render(<App />, document.getElementById('root'))
