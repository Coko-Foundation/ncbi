/* eslint-disable sort-keys */
/* eslint-disable react/sort-comp */
/* eslint-disable no-underscore-dangle */
import React from 'react'
import axios from 'axios'
import { Column, Table, SortDirection, AutoSizer } from 'react-virtualized'
import 'react-virtualized/styles.css'
import _ from 'lodash'

let list = []

axios
  .post('https://rickandmortyapi.com/graphql', {
    page: 1,
    operationName: null,
    variables: {},
    query: `{\n  characters(page: ${1}) {\n    info {\n      count\n      pages\n      next\n      prev\n    }\n    results {\n      id\n      name\n      gender\n      status\n    }\n  }\n}\n`,
  })
  .then(response => {
    list = response.data.data.characters.results
    console.log(list)
  })
  .catch(response => console.log(response))

class Datatable1 extends React.Component {
  constructor(props) {
    super(props)

    const sortBy = 'name'
    const sortDirection = SortDirection.ASC
    const sortedList = this._sortList({ sortBy, sortDirection })

    this.state = {
      sortBy,
      sortDirection,
      sortedList,
    }
  }

  render() {
    return (
      <div style={{ height: 400 }}>
        <AutoSizer>
          {({ height, width }) => (
            <Table
              headerHeight={20}
              height={height}
              rowCount={this.state.sortedList.length}
              rowGetter={({ index }) => this.state.sortedList[index]}
              rowHeight={30}
              sort={this._sort}
              sortBy={this.state.sortBy}
              sortDirection={this.state.sortDirection}
              width={width}
            >
              <Column label="Name" dataKey="name" width={200} />
              <Column width={300} label="Gender" dataKey="gender" />
            </Table>
          )}
        </AutoSizer>
      </div>
    )
  }

  _sortList = ({ sortBy, sortDirection }) => {
    const newList = _.sortBy(list, [sortBy])
    if (sortDirection === SortDirection.DESC) {
      newList.reverse()
    }
    return newList
  }

  _sort = ({ sortBy, sortDirection }) => {
    const sortedList = this._sortList({ sortBy, sortDirection })
    this.setState({ sortBy, sortDirection, sortedList })
  }
}

export default Datatable1
