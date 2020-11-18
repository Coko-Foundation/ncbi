/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */

import React from 'react'
import { Button } from '@pubsweet/ui'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'

import { Status } from '../../../../components'
import { TableLocalData } from '../../../../components/Datatable'

import query from '../../graphql'

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`

const StyledButton = styled(Button)`
  min-width: 0;
  text-transform: none;
`

const SourceConvertedFiles = ({ bookComponent, files = [] }) => {
  const [reconvertBookComponent] = useMutation(query.RECONVERT_FILE)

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
                  reconvertBookComponent({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                    variables: {
                      id: bookComponent.id,
                    },
                  })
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
        if (!rowData.convertedFile) return '-'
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
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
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
