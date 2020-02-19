/* eslint-disable react/no-unused-state */
/* eslint-disable no-unused-vars */
import React, { Component } from 'react'
import { Icon } from '@pubsweet/ui'
import { Column, InfiniteLoader, SortDirection } from 'react-virtualized'
import styled from 'styled-components'
import _ from 'lodash'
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
  constructor(props) {
    super(props)

    const sortBy = 'name'
    const sortDirection = SortDirection.ASC
    // eslint-disable-next-line no-underscore-dangle
    const _onlineRows = this.sortList({ sortBy, sortDirection })

    this.state = {
      count: 0,
      onlineRows: _onlineRows,
      page: 1,
      perPage: 20,
      pages: 0,
      threshold: 10,
      scrollToIndex: undefined,
      sortBy,
      sortDirection,
      currentScrollIndex: 0,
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
    document.addEventListener('keydown', this.handleKeyEvent)
    getRows(0).then(res => {
      this.setState({
        count: res.data.data.characters.info.count,
        onlineRows: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
      })
    })
  }
  componentWillUnmount() {
    document.removeEventListener('keydown', () => {})
  }

  sortList = ({ onlineRows, sortBy, sortDirection }) => {
    console.log('sortDirection', sortDirection)
    let newList = _.sortBy(onlineRows, [sortBy])
    if (sortDirection === SortDirection.DESC) {
      newList.reverse()
    }
    return newList
  }

  _sort = ({ sortBy, sortDirection }) => {
    console.log('sortBy, sortDirection', sortBy, sortDirection)
    // eslint-disable-next-line prefer-destructuring
    const { onlineRows } = this.state
    const sortedRows = this.sortList({ onlineRows, sortBy, sortDirection })
    this.setState({ sortBy, sortDirection, onlineRows: sortedRows })
  }

  handleKeyEvent = event => {
    event.preventDefault()
    const { onlineRows, currentScrollIndex } = this.state
    if (
      event.key === 'ArrowDown' &&
      currentScrollIndex + 1 < onlineRows.length
    ) {
      this.setState({
        currentScrollIndex: currentScrollIndex + 1,
      })
    }
    if (event.key === 'ArrowUp' && currentScrollIndex - 1 >= 0) {
      this.setState({
        currentScrollIndex: currentScrollIndex - 1,
      })
    }
  }

  render() {
    const {
      page,
      perPage,
      scrollToIndex,
      pages,
      threshold,
      sortBy,
      sortDirection,
    } = this.state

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

            return getRows(newPage).then(res => {
              this.setState(prevstate => ({
                count: res.data.data.characters.info.count,
                onlineRows: res.data.data.characters.results,
                threshold: startIndex + perPage / 2,
                page: newPage + 1, // res.data.data.characters.info.pages,
                // pages: res.data.data.characters.info.pages,
                scrollToIndex: newPage * prevstate.perPage,
              }))
            })
          }}
          minimumBatchSize={perPage}
          rowCount={this.state.count && 20}
          threshold={this.state.count && 20}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              {...this.props}
              autoHeight
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={onRowsRendered}
              registerChild={registerChild}
              rowCount={this.state.onlineRows.length}
              rowHeight={rowHeight}
              rows={this.state.onlineRows}
              scrollToAlignment="center"
              scrollToIndex={scrollToIndex}
              sort={this.sort}
              sortBy={sortBy}
              sortDirection={sortDirection}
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
