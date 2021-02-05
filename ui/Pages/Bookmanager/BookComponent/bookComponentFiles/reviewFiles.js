/* eslint-disable spaced-comment */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import { TableLocalData } from '../../../../components/Datatable'
import { getDisplayName } from '../../../../common/utils1'

//#region styledComponent
const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee;
  }
`

const StyledLink = styled(Link)`
  text-transform: none;
`

//#endregion
const ReviewFiles = ({ files = [] }) => {
  const columns = [
    {
      cellRenderer: () => ({ cellData }) => <StyledLink>{cellData}</StyledLink>,
      dataKey: 'name',
      disableSort: true,
      label: 'Filename ',
    },

    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
          {rowData.owner?.username && `by ${getDisplayName(rowData.owner)}`}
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
