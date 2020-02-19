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
    }

    // const self = this

    // getRows(1).then(res => {
    //   self.setState({
    //     count: res.data.data.characters.info.count,
    //     onlineRows: res.data.data.characters.results,
    //     pages: res.data.data.characters.info.pages,
    //   })
    // })

    // this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  // async handleRowsScroll({ stopIndex }) {
  //   const page = Math.ceil(stopIndex / this.state.perPage)

  //   // eslint-disable-next-line no-debugger
  //   debugger
  //   const res = await getRows(page)
  //   this.setState({
  //     onlineRows: res.data.data.characters.results,
  //     page,
  //     scrollToIndex: undefined,
  //   })
  // }

  // eslint-disable-next-line react/sort-comp
  async handlePageChange(page) {
    // eslint-disable-next-line no-debugger
    // debugger
    const res = await getRows(page)
    this.setState(prevstate => ({
      count: res.data.data.characters.info.count,
      onlineRows: res.data.data.characters.results,
      page,
      pages: res.data.data.characters.info.pages,
      scrollToIndex: (page - 1) * prevstate.perPage,
    }))
  }

  componentDidMount() {
    // this.setState({ rowHeight: this.props.rowHeight })
    getRows(1).then(res => {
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
            // eslint-disable-next-line no-debugger
            // debugger
            const newPage = Math.ceil(stopIndex / perPage)
            getRows(newPage).then(res => {
              this.setState(prevstate => ({
                count: res.data.data.characters.info.count,
                onlineRows: res.data.data.characters.results,
                threshold: startIndex + perPage / 2,
                // page: res.data.data.characters.info.pages,
                // pages: res.data.data.characters.info.pages,
                // scrollToIndex: (page - 1) * prevstate.perPage,
              }))
            })
          }}
          //  minimumBatchSize={perPage}
          rowCount={this.state.count}
          // threshold={threshold}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={onRowsRendered}
              registerChild={registerChild}
              rowCount={this.state.onlineRows.length}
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
          )}
        </InfiniteLoader>
      </Wrapper>
    )
  }
}

export default Datatable
