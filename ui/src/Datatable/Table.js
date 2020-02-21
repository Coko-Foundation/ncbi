/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable react/no-unused-state */
import React, { Component } from 'react'
import { Icon, label } from '@pubsweet/ui'
import { Column, InfiniteLoader, SortDirection } from 'react-virtualized'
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
      filterValue: '',
      loadedData: [],
      page: 1,
      pages: 0,
      perPage: 20,
      scrollToIndex: undefined,
      sortBy,
      sortDirection,
    }

    this.handleChange = this.handleChange.bind(this)
    this.handleSubmit = this.handleSubmit.bind(this)

    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  componentDidMount() {
    this.loadMoreRows({ startIndex: 0, stopIndex: 1 })
    // getRows(0, this.state.filterValue).then(res => {
    //   this.setState({
    //     count: res.data.data.characters.info.count,
    //     loadedData: res.data.data.characters.results,
    //     pages: res.data.data.characters.info.pages,
    //   })
    // })
  }

  handleRowsScroll({ stopIndex }) {
    this.setState(prevState => {
      const page = Math.ceil(stopIndex / prevState.perPage)
      return { page, scrollToIndex: undefined }
    })
  }

  async handlePageChange(page) {
    const res = await getRows(page, this.state.filterValue)
    this.setState(prevstate => ({
      count: res.data.data.characters.info.count,
      loadedData: res.data.data.characters.results,
      page,
      pages: res.data.data.characters.info.pages,
      scrollToIndex: (page - 1) * prevstate.perPage,
    }))
  }

  handleChange(event) {
    this.setState({ filterValue: event.target.value })
  }
  handleSubmit(event) {
    getRows(0, this.state.filterValue).then(res => {
      this.setState({
        count: res.data.data.characters.info.count,
        loadedData: res.data.data.characters.results,
        pages: res.data.data.characters.info.pages,
      })
    })
    event.preventDefault()
  }
  sortList = ({ loadedData, sortBy, sortDirection }) => {
    const newList = _.sortBy(loadedData, [sortBy])
    if (sortDirection === SortDirection.DESC) {
      return newList.reverse()
    }
    return newList
  }

  // todo : refactor dublicate call this function insted of inline call
  _sort = ({ sortBy, sortDirection }) => {
    const { loadedData } = this.state
    const sortedRows = this.sortList({ loadedData, sortBy, sortDirection })
    this.setState({ loadedData: sortedRows, sortBy, sortDirection })
  }
  loadMoreRows = ({ startIndex, stopIndex }) => {
    const newPage = Math.ceil(stopIndex / this.state.perPage)
    return getRows(newPage, this.state.filterValue).then(res => {
      this.setState(prevstate => ({
        count: res.data.data.characters.info.count,
        loadedData: res.data.data.characters.results,
        page: newPage + 1,
        scrollToIndex: newPage * prevstate.perPage,
        threshold: startIndex + this.state.perPage / 2,
      }))
    })
  }

  render() {
    const {
      page,
      perPage,
      pages,
      sortBy,
      sortDirection,
      loadedData,
      scrollToIndex,
    } = this.state

    const headerHeight = 40
    const rowHeight = 30
    const height = 90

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
          isRowLoaded={({ index }) => !!this.state.loadedData[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            return this.loadMoreRows(startIndex, stopIndex)
            // const newPage = Math.floor(stopIndex / perPage)

            // return getRows(newPage, this.state.filterValue).then(res => {
            //   this.setState(prevstate => ({
            //     count: res.data.data.characters.info.count,
            //     loadedData: res.data.data.characters.results,
            //     page: newPage + 1, // res.data.data.characters.info.pages,
            //     // pages: res.data.data.characters.info.pages,
            //     scrollToIndex: newPage * prevstate.perPage,
            //     threshold: startIndex + perPage / 2,
            //   }))
            // })
          }}
          minimumBatchSize={20}
          rowCount={loadedData.length || 100000000000}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              {...this.props}
              autoHeight
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={onRowsRendered}
              ref={registerChild}
              rowCount={loadedData.length}
              rowGetter={({ index }) => this.state.loadedData[index]}
              rowHeight={rowHeight}
              rows={loadedData}
              scrollToAlignment="start"
              scrollToIndex={scrollToIndex}
              // eslint-disable-next-line no-shadow
              sort={({ sortBy, sortDirection }) => {
                // todo : here we should make the call with request parameters for sorting
                const sortedRows = this.sortList({
                  loadedData,
                  sortBy,
                  sortDirection,
                })
                this.setState({ loadedData: sortedRows, sortBy, sortDirection })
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
