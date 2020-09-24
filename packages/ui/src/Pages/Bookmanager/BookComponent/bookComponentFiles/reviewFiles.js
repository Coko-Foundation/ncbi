/* eslint-disable spaced-comment */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { Button } from '@pubsweet/ui'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { TableLocalData } from '../../../../components/Datatable'
//#region styledComponent
const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`

const StyledButton = styled(Button)`
  text-transform: none;
`
//#endregion
const ReviewFiles = ({ files = [] }) => {
  const columns = [
    {
      cellRenderer: () => ({ cellData }) => (
        <StyledButton>{cellData}</StyledButton>
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Filename ',
    },

    {
      cellRenderer: () => ({ cellData }) => (
        <>
          {' '}
          {moment
            .utc(cellData)
            .utcOffset(moment().utcOffset())
            .format('L LT')}{' '}
          by Admin
        </>
      ),
      dataKey: 'created',
      disableSort: true,
      label: 'Uploaded ',
      width: 700,
    },
  ]

  const dataTable = files || []

  return (
    <>
      <StyledTableLocalData
        columns={columns}
        dataTable={dataTable}
        headerHeight="50"
        key="book-component-files"
        noDataMessage="No files available"
        onRowClick={props => {
          const rowData = files[props.index]
          const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.id}&category=comment`

          window.location.href = link
        }}
        rowHeight="40"
      />
    </>
  )
}

export default ReviewFiles
