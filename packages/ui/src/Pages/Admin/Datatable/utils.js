/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
import React from 'react'
import styled from 'styled-components'
import axios from 'axios'
import { Icon as UIIcon } from '@pubsweet/ui'
import * as predefined from './PredefinedColumns'

const Icon = styled(UIIcon)`
  background: #eee;
`

// eslint-disable-next-line import/prefer-default-export
export const getRows = (page, filter = '', status = '') =>
  axios.post('https://rickandmortyapi.com/graphql', {
    operationName: null,
    query: `{  characters(page: ${page}, filter: {gender: "${filter}", status : "${status}"}) {    info {      count      pages      next      prev    }    results {      id      name      gender      status    }  }}`,
    startIndex: 1,
    variables: {},
  })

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
    label: props.label,
    width: props.width,
  }
  if (props.headerRowRenderer) {
    const headerRowRenderer = predefined.default.headers[
      props.headerRowRenderer
    ]
      ? predefined.default.headers[props.headerRowRenderer]
      : props.headerRowRenderer

    columnProps.headerRowRenderer = headerRowRenderer(state, setState)
  }

  if (props.headerRenderer) {
    const headerRenderer = predefined.default.headers[props.headerRenderer]
      ? predefined.default.headers[props.headerRenderer]
      : props.headerRenderer
    columnProps.headerRenderer = headerRenderer(state, setState)
  }

  if (props.cellRenderer) {
    const cellRenderer = predefined.default.cells[props.cellRenderer]
      ? predefined.default.cells[props.cellRenderer]
      : props.cellRenderer
    columnProps.cellRenderer = cellRenderer(state, setState)
  }

  return columnProps
}

export const Actions = ({ cellData }) => <Icon color="grey">edit</Icon>
