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

const headerRendererCheck = (state, setState, columnProps) => props => (
  <CheckboxHead>
    <Checkbox
      data-test-id="table-header-check"
      checked={state.checkAll || false}
      name="checkbox-header"
      onChange={event => {
        const data = state.loadedData.map(obj => {
          // eslint-disable-next-line no-param-reassign
          obj.checked = event.target.checked
          return obj
        })
        columnProps.checkBoxFn(event.target.checked)
        return setState({
          ...state,
          checkAll: event.target.checked,
          loadedData: data,
          selectedData: data,
        })
      }}
    />
  </CheckboxHead>
)

const cellRendererCheck = (state, setState, columnProps) => ({ cellData }) => {
  const index = state.loadedData.findIndex(item => item.id === cellData)

  return (
    <Checkbox
      data-test-id="table-row-check"
      checked={state.loadedData[index].checked || false}
      name="checkbox-row"
      onChange={event => {
        const prevState = state.loadedData
        prevState[index].checked = event.target.checked
        columnProps.checkBoxFn(prevState[index])
        return setState({ ...state, loadedData: prevState })
      }}
      recodId={cellData}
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
