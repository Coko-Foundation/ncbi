/* eslint-disable react/prop-types */
/* eslint-disable no-empty-pattern */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useState, useEffect } from 'react'
import merge from 'deepmerge'
import { get } from 'lodash'

import useCustomQuery from '../common/useCustomQuery'

import ActionBar from './ActionBar'
// import IconButton from './IconButton'
import Pagination from '../components/Datatable/Pagination'

export default ({
  tools = [],
  toolBarProps,
  pushRightAfter,
  children,
  selected,
  query,
  target,
  variables: initVariables,
  ...props
}) => {
  const [getData, { data, variables }] = query
    ? useCustomQuery(query)
    : [null, [null, null]]

  const [selectedRows, setSelectedRows] = useState(selected || [])

  useEffect(() => {
    if (getData != null) {
      getData({
        variables: Object.assign({}, variables, initVariables),
      })
    }
  }, [JSON.stringify(initVariables)])

  const rootResults = get(data || [], target) || {
    metadata: { total: 0 },
    results: [],
  }

  const loadedData = rootResults.results.map(row => {
    row.checked = selectedRows.includes(row.id)
    return row
  })

  const count = rootResults.metadata.total
  if (parseInt(count, 10) > 0 && loadedData.length === 0) {
    getData({
      variables: {
        ...variables,
        input: {
          ...variables.input,
          skip: variables.input.skip - variables.input.take,
        },
      },
    })
  }

  const mergeDataVariables = input => {
    getData({
      variables: merge(variables, input),
    })
  }

  const rowsSelection = item => {
    if (item === true) {
      setSelectedRows(['all'])
      return
    } else if (item === false) {
      setSelectedRows([])
      return
    }

    if (Array.isArray(item)) {
      const itemIds = item.map(tm => tm.id)
      if (item[0].checked) {
        const addSelectedRow = selectedRows.concat(itemIds)
        setSelectedRows([...new Set(addSelectedRow)])
      } else {
        setSelectedRows([...selectedRows.filter(id => !itemIds.includes(id))])
      }
      return
    }

    if (item.checked) {
      selectedRows.push(item.id)
      setSelectedRows([...selectedRows])
    } else {
      const index = selectedRows.indexOf(item.id)
      if (index > -1) {
        selectedRows.splice(index, 1)
      }
      setSelectedRows([...selectedRows])
    }
  }

  const checkboxColumn = {
    cellRenderer: 'checkbox',
    checkBoxFn: item => {
      rowsSelection(item)
    },
    dataKey: 'id',
    disableSort: true,
    headerRenderer: 'checkbox',
    headerRowRenderer: 'checkbox',
    width: '150',
  }

  return (
    <>
      {children({
        checkboxColumn,
        count,
        loadedData,
        mergeDataVariables,
        selectedRows,
      })}
      {tools.length > 0 && (
        <ActionBar
          items={
            tools &&
            tools.map(Tool => (
              <Tool
                key={`tool-${Tool.toString()}`}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                {...toolBarProps}
              />
            ))
          }
          middleComponents={[
            <Pagination
              currentPage={
                variables ? variables.input.skip / variables.input.take + 1 : 1
              }
              key="pagination"
              onPageChanged={page => {
                const { currentPage } = page
                setSelectedRows([])
                const variable = variables || initVariables
                getData({
                  variables: merge(variable, {
                    input: {
                      skip:
                        variable.input.take * currentPage - variable.input.take,
                      take: variable.input.take,
                    },
                  }),
                })
              }}
              pageLimit={
                variables
                  ? parseInt(variables.input.take, 10)
                  : parseInt(initVariables.input.take, 10)
              }
              pageNeighbours={1}
              showFirstPage={false}
              totalRecords={parseInt(count, 10)}
            />,
          ]}
          pushRightAfter={pushRightAfter}
        />
      )}
    </>
  )
}
