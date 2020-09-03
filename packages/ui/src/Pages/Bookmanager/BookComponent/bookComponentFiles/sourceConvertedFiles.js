/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { Button } from '@pubsweet/ui'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { TableLocalData } from './../../../../components/Datatable'
import ConstantsContext from '../../../../../../client/app/constantsContext'

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`

const StyledButton = styled(Button)`
  text-transform: none;
  min-width: 0;
`

const SourceConvertedFiles = ({ files = [] }) => {
  const { s } = useContext(ConstantsContext)

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <StyledButton>{cellData?.name}</StyledButton>
      ),
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Source ',
    },
    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 350,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <StyledButton>{cellData?.name}</StyledButton>
      ),
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
    },

    {
      cellRenderer: () => ({ cellData }) => (
        <>{s(`bookComponent.status.${cellData}`)}</>
      ),
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 450,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <>
          {moment
            .utc(cellData)
            .utcOffset(moment().utcOffset())
            .format('L LT')}{' '}
          by Admin
        </>
      ),
      dataKey: 'created',
      width: 550,

      disableSort: true,
      label: 'Uploaded ',
    },
  ]
  return (
    <StyledTableLocalData
      columns={columns}
      dataTable={files || []}
      headerHeight="50"
      highlightFirstRow
      key="book-component-files"
      noDataMessage="No files available"
      onRowClick={props => {
        const rowData = files[props.index]
        let link = null
        if (props.columnField === 'sourceFile') {
          link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.sourceFile.id}&category=source`
        } else if (props.columnField === 'convertedFile') {
          link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.convertedFile.id}&category=converted`
        }
        link ? (window.location.href = link) : null
      }}
      rowHeight="40"
    />
  )
}

export default SourceConvertedFiles
