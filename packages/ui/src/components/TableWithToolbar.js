/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import ActionBar from './ActionBar'

export default ({
  tools,
  toolBarProps,
  pushRightAfter,
  children,
  ...props
}) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [variables, setVariables] = useState(props.variables)

  const rowsSelection = (item, state) => {
    setVariables(state.variables)
    if (item === true) {
      setSelectedRows(['all'])
      return
    } else if (item === false) {
      setSelectedRows([])
      return
    }

    if (item.checked) {
      selectedRows.push(item.id)
      setSelectedRows(selectedRows)
    } else {
      const index = selectedRows.indexOf(item.id)
      if (index > -1) {
        selectedRows.splice(index, 1)
      }
      setSelectedRows(selectedRows)
    }
  }

  const checkboxColumn = {
    cellRenderer: 'checkbox',
    checkBoxFn: (item, state) => rowsSelection(item, state),
    dataKey: 'id',
    disableSort: true,
    headerRenderer: 'checkbox',
    headerRowRenderer: 'checkbox',
    width: '150',
  }

  return (
    <>
      {children({ checkboxColumn, variables })}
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
        pushRightAfter={pushRightAfter}
      />
    </>
  )
}
