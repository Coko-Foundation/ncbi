/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect, useState } from 'react'
import merge from 'deepmerge'
import { useLazyQuery } from '@apollo/react-hooks'
import { th } from '@pubsweet/ui-toolkit'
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
const NoData = styled.div`
  margin: 20px;
  text-align: center;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  text-transform: capitalize;
  color: #939393;
`

const Table = ({
  query,
  columns,
  infinityScroll,
  target,
  variables,
  noDataMessage,
}) => {
  const [state, setState] = useState({
    checkAll: false,
    count: 0,
    loadedData: [],
    page: 1,
    sortBy: 'name',
    sortDirection: SortDirection.ASC,
    variables,
  })

  const [getData] = useLazyQuery(query, {
    fetchPolicy: 'no-cache',
    onCompleted: res => {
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
      variables: state.variables,
    })
  }, [])

  // if (state.loadedData.length === 0) return null

  const handleRowsScroll = ({ stopIndex }) => {
    const page = Math.ceil(stopIndex / state.variables.input.take)
    setState({
      ...state,
      page,
    })
  }

  const headerHeight = 40
  const rowHeight = 40
  const height =
    rowHeight * state.variables.input.take +
    headerHeight -
    (infinityScroll ? 5 * rowHeight : 0)

  return (
    <Root>
      {infinityScroll && (
        <>
          <InfiniteLoader
            isRowLoaded={({ index }) => !!state.loadedData[index]}
            loadMoreRows={({ startIndex, stopIndex }) => {
              const take = stopIndex - startIndex
              const variable = merge(state.variables, {
                input: { skip: startIndex, take },
              })
              return getData({
                variables: variable,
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
        </>
      )}
      {!infinityScroll && (
        <>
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
            noRowsRenderer={() => (
              <NoData>
                {' '}
                {noDataMessage || ' No data available in table'}{' '}
              </NoData>
            )}
          />
          {state.loadedData.length > 0 && (
            <Pagination
              onPageChanged={data => {
                const { currentPage } = data
                const variable = merge(state.variables, {
                  input: {
                    skip:
                      state.variables.input.take * currentPage -
                      state.variables.input.take,
                    take: state.variables.input.take,
                  },
                })
                getData({
                  variables: variable,
                })
              }}
              pageLimit={parseInt(state.variables.input.take, 10)}
              pageNeighbours={1}
              totalRecords={parseInt(state.count, 10)}
            />
          )}
        </>
      )}
    </Root>
  )
}

export default Table
