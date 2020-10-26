/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import ActionBar from './ActionBar'
// import IconButton from './IconButton'
// import Pagination from '../components/Datatable/Pagination'

export default ({
  tools = [],
  toolBarProps,
  pushRightAfter,
  children,
  selected,
  ...props
}) => {
  const [selectedRows, setSelectedRows] = useState(selected || [])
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

  // const Pagination = (initVariables, variables, count) => {
  //   return (
  //     <Pagination
  //       currentPage={
  //         variables ? variables.input.skip / variables.input.take + 1 : 1
  //       }
  //       key="pagination"
  //       onPageChanged={pagination => {
  //         const { currentPage } = pagination
  //         setSelectedRows([])
  //         const variable = variables || initVariables
  //         getData({
  //           variables: merge(variable, {
  //             input: {
  //               skip: variable.input.take * currentPage - variable.input.take,
  //               take: variable.input.take,
  //             },
  //           }),
  //         })
  //       }}
  //       pageLimit={
  //         variables
  //           ? parseInt(variables.input.take, 10)
  //           : parseInt(initVariables.input.take, 10)
  //       }
  //       pageNeighbours={1}
  //       totalRecords={parseInt(count, 10)}
  //     />
  //   )
  // }
  // TODO: add pagination component

  return (
    <>
      {children({ checkboxColumn, selectedRows, setSelectedRows })}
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
          middleComponents={[]}
          pushRightAfter={pushRightAfter}
        />
      )}
    </>
  )
}
