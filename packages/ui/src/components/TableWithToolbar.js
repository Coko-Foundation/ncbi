/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import ActionBar from './ActionBar'

export default ({ tools, toolBarProps, pushRightAfter, children }) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [uuid, refetchData] = useState(uuidv4())

  const rowsSelection = item => {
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
    checkBoxFn: item => rowsSelection(item),
    dataKey: 'id',
    disableSort: true,
    headerRenderer: 'checkbox',
    headerRowRenderer: 'checkbox',
    width: '150',
  }

  return (
    <>
      {children({ checkboxColumn, uuid })}
      <ActionBar
        items={
          tools &&
          tools.map(Tool => (
            <Tool
              refetchData={refetchData}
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
