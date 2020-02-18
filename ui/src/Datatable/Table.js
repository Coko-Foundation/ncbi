/* eslint-disable no-unused-vars */
import React, { Component } from 'react'
import { Icon } from '@pubsweet/ui'
import { Column } from 'react-virtualized'
import styled from 'styled-components'

import VirtualizedTable from './VirtualizedTable'
import Paginator from './Paginator'
import { getRows, getRowsNew } from './utils'

const Wrapper = styled.div`
  margin: 10px;
`

// eslint-disable-next-line react/prop-types
const CountCell = ({ cellData }) => (
  <div>
    <Icon color="green" name="mail">
      mail
    </Icon>
    {cellData}
  </div>
)

class Datatable extends Component {
  constructor() {
    super()
    this.state = {
      onlineRows: [],
      page: 1,
      perPage: 0,
      count: 0,
      pages: 0,

      scrollToIndex: undefined,
    }

    const self = this

    getRowsNew(1).then(res => {
      self.setState({
        onlineRows: res.data.data.characters.results,
        count: res.data.data.characters.info.count,
        pages: res.data.data.characters.info.pages,
      })
    })

    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  async handleRowsScroll({ stopIndex }) {
    const page = Math.ceil(stopIndex / this.state.perPage)
    const res = await getRowsNew(page)
    this.setState({
      onlineRows: res.data.data.characters.results,
      page,
      scrollToIndex: undefined,
    })
  }

  async handlePageChange(page) {
    const res = await getRowsNew(page)
    this.setState(prevstate => {
      return {
        count: res.data.data.characters.info.count,
        onlineRows: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
        page: res.data.data.characters.info.pages,
        scrollToIndex: (page - 1) * prevstate.perPage,
      }
    })
  }

  render() {
    const { page, perPage, scrollToIndex, pages, count } = this.state

    const headerHeight = 20
    const rowHeight = 40
    const height = 400
    return (
      <Wrapper>
        <Paginator
          currentPage={page}
          onPageChange={this.handlePageChange}
          pageCount={pages}
          showStart
        />
        <VirtualizedTable
          headerHeight={headerHeight}
          height={height}
          onRowsRendered={this.handleRowsScroll}
          rowCount={count}
          rowHeight={rowHeight}
          rows={this.state.onlineRows}
          scrollToAlignment="start"
          scrollToIndex={scrollToIndex}
        >
          <Column dataKey="id" label="Id" width={100} />
          <Column dataKey="name" label="Name" width={250} />
          <Column
            cellRenderer={CountCell}
            dataKey="count"
            label="Count"
            width={100}
          />
        </VirtualizedTable>
      </Wrapper>
    )
  }
}

export default Datatable
