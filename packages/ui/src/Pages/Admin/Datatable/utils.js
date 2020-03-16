/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
import React from 'react'
import styled from 'styled-components'
import { Icon as UIIcon } from '@pubsweet/ui'
import * as predefined from './PredefinedColumns'

const Icon = styled(UIIcon)`
  background: #eee;
`

export const CountCell = ({ cellData }) => (
  <div>
    <Icon color="dark-green" name="mail">
      user
    </Icon>
    {cellData}
  </div>
)

export const calculateColumnProps = (state, setState, props) => {
  const columnProps = {
    dataKey: props.dataKey,
    disableSort: props.disableSort,
    key: props.dataKey,
    label: props.label,
    width: props.width || 'auto',
  }
  if (props.headerRowRenderer) {
    const headerRowRenderer = predefined.default.headers[
      props.headerRowRenderer
    ]
      ? predefined.default.headers[props.headerRowRenderer]
      : props.headerRowRenderer

    columnProps.headerRowRenderer = headerRowRenderer(state, setState, props)
  }

  if (props.headerRenderer) {
    const headerRenderer = predefined.default.headers[props.headerRenderer]
      ? predefined.default.headers[props.headerRenderer]
      : props.headerRenderer
    columnProps.headerRenderer = headerRenderer(state, setState, props)
  }

  if (props.cellRenderer) {
    const cellRenderer = predefined.default.cells[props.cellRenderer]
      ? predefined.default.cells[props.cellRenderer]
      : props.cellRenderer
    columnProps.cellRenderer = cellRenderer(state, setState, props)
  }

  return columnProps
}

export const calculatePages = (totalRecords, recordsPerPage) =>
  Math.ceil(totalRecords / recordsPerPage)

export const Actions = ({ cellData }) => <Icon color="grey">edit</Icon>
