/* eslint react/prop-types: 0 */
/* eslint react/destructuring-assignment: 0 */
import React, { useState } from 'react'

export const SelectContext = React.createContext({})

export default props => {
  const [selectedRows, setSelectedRows] = useState([])
  const [currentItem, setCurrentItem] = useState(null)

  const updateSelection = (row, isChecked) => {
    if (isChecked) {
      // unCheck(row)

      selectedRows.splice(
        selectedRows.findIndex(x => x.id === row.id),
        1,
      )

      setSelectedRows([...selectedRows])
    } else {
      setSelectedRows([...selectedRows, row])
    }

    setCurrentItem(row.id)
  }

  return (
    <SelectContext.Provider
      value={{ selectedRows, setSelectedRows, currentItem, updateSelection }}
    >
      {props.children}
    </SelectContext.Provider>
  )
}
