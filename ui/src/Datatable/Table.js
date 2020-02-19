/* eslint-disable no-unused-vars */
import React, { Component } from 'react'
import { Icon } from '@pubsweet/ui'
import { Column, InfiniteLoader } from 'react-virtualized'
import styled from 'styled-components'

import VirtualizedTable from './VirtualizedTable'
import Paginator from './Paginator'
import { getRows } from './utils'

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
      count: 0,
      onlineRows: [],
      page: 1,
      perPage: 20,
      pages: 0,
      threshold: 10,
      scrollToIndex: undefined,
    }

    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  // eslint-disable-next-line react/sort-comp
  async handleRowsScroll({ startIndex, stopIndex }) {
    const { page, perPage } = this.setState
    const newPage = Math.floor(stopIndex / perPage)
    // eslint-disable-next-line no-debugger
    // debugger
    if (newPage !== page) {
      getRows(newPage).then(res => {
        this.setState(prevstate => ({
          count: res.data.data.characters.info.count,
          onlineRows: res.data.data.characters.results,
          threshold: startIndex + perPage / 2,
          page: newPage + 1, // res.data.data.characters.info.pages,
          // pages: res.data.data.characters.info.pages,
          scrollToIndex: newPage * prevstate.perPage,
        }))
      })
    }
  }

  // eslint-disable-next-line react/sort-comp
  async handlePageChange(page) {
    // eslint-disable-next-line no-debugger
    const res = await getRows(page)
    this.setState(prevstate => ({
      count: res.data.data.characters.info.count,
      onlineRows: res.data.data.characters.results,
      page,
      pages: res.data.data.characters.info.pages,
      // scrollToIndex: (page - 1) * prevstate.perPage,
    }))
  }

  componentDidMount() {
    getRows(0).then(res => {
      this.setState({
        count: res.data.data.characters.info.count,
        onlineRows: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
      })
    })
  }

  render() {
    const { page, perPage, scrollToIndex, pages, threshold } = this.state

    const headerHeight = 40
    const rowHeight = 40
    const height = 400

    // eslint-disable-next-line no-debugger
    // debugger
    return (
      <Wrapper>
        <Paginator
          currentPage={page}
          onPageChange={this.handlePageChange}
          pageCount={pages}
          showStart
        />
        <InfiniteLoader
          isRowLoaded={({ index }) => !!this.state.onlineRows[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            const newPage = Math.floor(stopIndex / perPage)

            return getRows(newPage)
            // .then(res => {
            //   this.setState(prevstate => ({
            //     count: res.data.data.characters.info.count,
            //     onlineRows: res.data.data.characters.results,
            //     threshold: startIndex + perPage / 2,
            //     page: newPage + 1, // res.data.data.characters.info.pages,
            //     // pages: res.data.data.characters.info.pages,
            //     scrollToIndex: newPage * prevstate.perPage,
            //   }))
            // })
          }}
          minimumBatchSize={perPage}
          rowCount={this.state.count && 20}
          threshold={this.state.count && 20}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              autoHeight
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={onRowsRendered}
              registerChild={registerChild}
              rowCount={this.state.onlineRows.length}
              rowHeight={rowHeight}
              rows={this.state.onlineRows}
              scrollToAlignment="end"
              scrollToIndex={scrollToIndex}
              // isScrolling={isScrolling}
              // onScroll={onChildScroll}
              // scrollTop={scrollTop}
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
          )}
        </InfiniteLoader>
      </Wrapper>
    )
  }
}

export default Datatable
