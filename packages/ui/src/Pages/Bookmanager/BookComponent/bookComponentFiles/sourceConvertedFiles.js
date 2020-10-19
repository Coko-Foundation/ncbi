/* eslint-disable react/prop-types */
import React from 'react'
import { Button } from '@pubsweet/ui'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { Status } from './../../../../components'
import { TableLocalData } from './../../../../components/Datatable'
// import ConstantsContext from '../../../../../../client/app/constantsContext'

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
  // const { s } = useContext(ConstantsContext)

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.sourceFile.id}&category=source`

        return (
          <>
            <StyledButton onClick={() => (window.location.href = link)}>
              {cellData?.name}
            </StyledButton>
            {rowData.id === files[0].id && (
              <Button
                onClick={() => {
                  console.log('convert again')
                }}
                primary
                size="small"
              >
                Convert
              </Button>
            )}
          </>
        )
      },
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Source ',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Status
          locked={files[0]?.id !== rowData.id}
          status={cellData}
          type="file"
        />
      ),
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 350,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.convertedFile.id}&category=converted`
        return (
          <StyledButton onClick={() => (window.location.href = link)}>
            {cellData?.name}
          </StyledButton>
        )
      },
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
      width: 600,
    },

    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 350,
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
      disableSort: true,
      label: 'Uploaded ',
      width: 1150,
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
      rowHeight="40"
    />
  )
}

export default SourceConvertedFiles
