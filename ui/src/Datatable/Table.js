/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/no-unused-state */
/* eslint-disable no-unused-vars */
import React, { Component } from 'react'
import { Icon, label } from '@pubsweet/ui'
import { Column, InfiniteLoader, SortDirection } from 'react-virtualized'
import styled from 'styled-components'
import _ from 'lodash'
import VirtualizedTable from './VirtualizedTable'
import Paginator from './Paginator'
import { getRows } from './utils'

class Datatable extends Component {
  constructor(props) {
    super(props)
    const sortBy = 'name'
    const sortDirection = SortDirection.ASC

    this.state = {
      count: 0,
      // currentScrollIndex: 0,
      filterValue: '',
      onlineRows: this.sortList({ sortBy, sortDirection }),
      page: 1,
      pages: 0,
      perPage: 20,
      // scrollToIndex: undefined,
      sortBy,
      sortDirection,
    }

    this.handleChange = this.handleChange.bind(this)
    this.handleSubmit = this.handleSubmit.bind(this)
    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  // eslint-disable-next-line react/sort-comp
  async handleRowsScroll({ startIndex, stopIndex }) {
    const { page, perPage, filterValue } = this.setState
    const newPage = Math.ceil(stopIndex / perPage)
    if (newPage !== page) {
      getRows(newPage, filterValue).then(res => {
        this.setState(prevstate => ({
          count: res.data.data.characters.info.count,
          onlineRows: res.data.data.characters.results,
          page: newPage, // res.data.data.characters.info.pages,
          scrollToIndex: newPage * prevstate.perPage,
          threshold: startIndex + perPage / 2,
        }))
      })
    }
  }

  // eslint-disable-next-line react/sort-comp
  async handlePageChange(page) {
    const res = await getRows(page, this.state.filterValue)
    this.setState(prevstate => ({
      count: res.data.data.characters.info.count,
      onlineRows: res.data.data.characters.results,
      page,
      pages: res.data.data.characters.info.pages,
      scrollToIndex: (page - 1) * prevstate.perPage,
    }))
  }

  componentDidMount() {
    getRows(0, this.state.filterValue).then(res => {
      this.setState({
        count: res.data.data.characters.info.count,
        onlineRows: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
      })
    })
  }
  handleChange(event) {
    this.setState({ filterValue: event.target.value })
  }
  handleSubmit(event) {
    // alert('A name was submitted: ' + this.state.filterValue)

    getRows(0, this.state.filterValue).then(res => {
      this.setState({
        count: res.data.data.characters.info.count,
        onlineRows: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
      })
    })
    event.preventDefault()
  }
  sortList = ({ onlineRows, sortBy, sortDirection }) => {
    // console.log(sortBy, '--sortDirection--', sortDirection)

    const newList = _.sortBy(onlineRows, [sortBy])
    if (sortDirection === SortDirection.DESC) {
      return newList.reverse()
    }
    return newList
  }
  // todo: refactor dublicate
  // todo : call this function insted of inline call
  _sort = ({ sortBy, sortDirection }) => {
    // console.log('sortBy, sortDirection', sortBy, sortDirection)
    // eslint-disable-next-line prefer-destructuring
    const { onlineRows } = this.state
    const sortedRows = this.sortList({ onlineRows, sortBy, sortDirection })
    this.setState({ onlineRows: sortedRows, sortBy, sortDirection })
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
      onlineRows,
    } = this.state

    const headerHeight = 40
    const rowHeight = 30
    const height = 90

    // eslint-disable-next-line no-debugger
    // debugger
    return (
      <>
        <form onSubmit={this.handleSubmit}>
          <label>Gender: </label>
          <input
            name="gender"
            onChange={this.handleChange}
            type="text"
            value={this.state.filterValue}
          />
          <input type="submit" value="Submit" />
        </form>
        <Paginator
          currentPage={page}
          onPageChange={this.handlePageChange}
          pageCount={pages}
          showStart
        />
        <InfiniteLoader
          isRowLoaded={({ index }) => !!this.state.onlineRows[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            // console.log(startIndex, stopIndex)
            const newPage = Math.floor(stopIndex / perPage)

            return getRows(newPage, this.state.filterValue).then(res => {
              this.setState(prevstate => ({
                count: res.data.data.characters.info.count,
                onlineRows: res.data.data.characters.results,
                page: newPage + 1, // res.data.data.characters.info.pages,
                // pages: res.data.data.characters.info.pages,
                scrollToIndex: newPage * prevstate.perPage,
                threshold: startIndex + perPage / 2,
              }))
            })
          }}
          rowCount={onlineRows.length}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              {...this.props}
              autoHeight
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={onRowsRendered}
              // registerChild={registerChild}
              ref={registerChild}
              rowCount={onlineRows.length}
              rowHeight={rowHeight}
              rows={onlineRows}
              scrollToAlignment="center"
              scrollToIndex={undefined}
              // eslint-disable-next-line no-shadow
              sort={({ sortBy, sortDirection }) => {
                // todo : here we should make the call with request parameters for sorting
                // console.log('sortBy, sortDirection', sortBy, sortDirection)
                const sortedRows = this.sortList({
                  onlineRows,
                  sortBy,
                  sortDirection,
                })
                this.setState({ onlineRows: sortedRows, sortBy, sortDirection })
              }}
              // eslint-disable-next-line no-shadow
              sortBy={sortBy}
              sortDirection={sortDirection}
            >
              <Column dataKey="id" label="Id" width={100} />
              <Column dataKey="name" label="Name" width={250} />
              <Column
                cellRenderer={CountCell}
                dataKey="gender"
                label="Gender"
                width={250}
              />
            </VirtualizedTable>
          )}
        </InfiniteLoader>
      </>
    )
  }
}

// eslint-disable-next-line react/prop-types
const CountCell = ({ cellData }) => (
  <div>
    <Icon color="green" name="mail">
      user
    </Icon>
    {cellData}
  </div>
)

export default Datatable
