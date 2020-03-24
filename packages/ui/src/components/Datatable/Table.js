/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect, useState } from 'react'
import { useLazyQuery } from '@apollo/react-hooks'
import { InfiniteLoader, SortDirection } from 'react-virtualized'
import _ from 'lodash'

import styled from 'styled-components'

import DataTable from './DataTable'
import Pagination from './Pagination'

const Root = styled.div`
  display: flex;
  flex: auto;
  flex-direction: column;
  .current-page {
    font-size: 1.5rem;
    vertical-align: middle;
  }
`

const Table = ({
  query,
  columns,
  infinityScroll,
  target,
  perPage,
  filterid,
}) => {
  const [state, setState] = useState({
    checkAll: false,
    count: 0,
    loadedData: [],
    page: 1,
    perPage,
    sortBy: 'name',
    sortDirection: SortDirection.ASC,
  })

  const [getData] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
    onCompleted: res => {
      console.log(target)
      const root = _.get(res, target)
      root.results.map(obj => {
        obj.checked = state.checkAll
        return obj
      })
      setState({
        ...state,
        count: root.metadata.total,
        loadedData: infinityScroll
          ? state.loadedData.concat(root.results)
          : root.results,
      })
    },
  })

  useEffect(() => {
    getData({
      variables: {
        id: `${filterid}`,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['name'] },
          take: state.perPage,
        },
      },
    })
  }, [])

  const handleRowsScroll = ({ stopIndex }) => {
    const page = Math.ceil(stopIndex / state.perPage)
    setState({
      ...state,
      page,
    })
  }

  const headerHeight = 40
  const rowHeight = 40
  const height =
    rowHeight * state.perPage +
    headerHeight -
    (infinityScroll ? 5 * rowHeight : 0)

  return (
    <Root>
      {infinityScroll && (
        <InfiniteLoader
          isRowLoaded={({ index }) => !!state.loadedData[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            const take = stopIndex - startIndex
            return getData({
              variables: {
                id: `${filterid}`,
                input: {
                  skip: startIndex,
                  sort: { direction: 'asc', field: ['name'] },
                  take,
                },
              },
            })
          }}
          rowCount={state.count}
          threshold={4}
        >
          {({ onRowsRendered, registerChild }) => (
            <DataTable
              columns={columns}
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={props => {
                handleRowsScroll(props)
                onRowsRendered(props)
              }}
              registerChild={registerChild}
              rowCount={state.loadedData.length}
              rowGetter={({ index }) => state.loadedData[index]}
              rowHeight={rowHeight}
              rows={state.loadedData}
              setState={setState} // should use context to pass state to other components
              state={state} // should use context to pass state to other components
            />
          )}
        </InfiniteLoader>
      )}
      {!infinityScroll && [
        <DataTable
          columns={columns}
          headerHeight={headerHeight}
          height={height}
          key="dddd"
          onRowsRendered={props => {
            handleRowsScroll(props)
          }}
          rowCount={state.loadedData.length}
          rowGetter={({ index }) => state.loadedData[index]}
          rowHeight={rowHeight}
          rows={state.loadedData}
          setState={setState} // should use context to pass state to other components
          state={state} // should use context to pass state to other components
        />,
        state.loadedData.length < 0 ? (
          <Pagination
            onPageChanged={data => {
              const { currentPage } = data
              getData({
                variables: {
                  id: `${filterid}`,
                  input: {
                    skip: state.perPage * currentPage - state.perPage,
                    take: state.perPage,
                  },
                },
              })
            }}
            pageLimit={parseInt(state.perPage, 10)}
            pageNeighbours={1}
            totalRecords={parseInt(state.count, 10)}
          />
        ) : null,
      ]}
    </Root>
  )
}

export default Table
