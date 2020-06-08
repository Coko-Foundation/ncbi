/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
import React from 'react'
import { Checkbox as UICheckbox } from '@pubsweet/ui'
import styled from 'styled-components'

const Checkbox = styled(UICheckbox)`
  padding-left: 1px;
`
const CheckboxHead = styled.div`
  padding-bottom: 7px;
`

const headerRendererCheck = (loadedData, columnProps) => () => {
  const check =
    loadedData.length > 0
      ? loadedData.every(item => item.checked === true)
      : false
  return (
    <CheckboxHead>
      <Checkbox
        checked={check}
        name="checkbox"
        onChange={event => {
          const data = loadedData.map(obj => {
            obj.checked = event.target.checked
            return obj
          })
          columnProps.checkBoxFn(data)
        }}
      />
    </CheckboxHead>
  )
}

const cellRendererCheck = (loadedData, columnProps) => ({ cellData }) => {
  const index = loadedData.findIndex(item => item.id === cellData)

  return (
    <Checkbox
      checked={loadedData[index].checked}
      data-test-id="select-all"
      name="checkbox"
      onChange={event => {
        loadedData[index].checked = event.target.checked
        columnProps.checkBoxFn(loadedData[index])
      }}
    />
  )
}

export default {
  cells: {
    checkbox: cellRendererCheck,
  },
  headers: {
    checkbox: headerRendererCheck,
  },
}
