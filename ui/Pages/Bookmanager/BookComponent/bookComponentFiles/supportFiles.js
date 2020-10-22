/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { map } from 'lodash'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { TableLocalData } from './../../../../components/Datatable'

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee !important;
  }
`

const StyledButton = styled(Button)`
  text-transform: none;
`

const NewButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin-left: auto;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const SupportFiles = ({ files = [] }) => {
  const [support, setSupportFiles] = useState({
    files: files[0]?.supportFiles,
    more: false,
  })

  useEffect(() => {
    if (files.length > 0) {
      setSupportFiles({ files: [...files[0]?.supportFiles], more: false })
    }
  }, [files])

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
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 250,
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
      width: 800,
    },
  ]

  const groupByName = {}

  // eslint-disable-next-line no-unused-expressions
  support?.files?.forEach(file => {
    if (groupByName[file.name]) {
      groupByName[file.name].push(file)
    } else {
      groupByName[file.name] = [file]
    }
  })

  let dataTable = []
  map(groupByName, grouped => {
    grouped.sort((a, b) =>
      Number(a.versionName) < Number(b.versionName) ? 1 : -1,
    )
    dataTable = dataTable.concat(grouped)
  })

  return (
    <>
      <StyledTableLocalData
        columns={columns}
        dataTable={dataTable}
        headerHeight="50"
        key="book-component-files"
        noDataMessage="No files available"
        onRowClick={props => {
          const rowData = support.files[props.index]
          const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.id}&category=support`

          window.location.href = link
        }}
        rowHeight="40"
      />
      {!support.more ? (
        <NewButton
          onClick={e => {
            let fileList = []
            files.forEach(fileVersion => {
              fileList = fileList.concat(fileVersion.supportFiles)
            })
            setSupportFiles({ files: [...fileList], more: true })
          }}
          primary
          size="small"
        >
          Show all versions
        </NewButton>
      ) : (
        <NewButton
          onClick={e => {
            setSupportFiles({ files: files[0].supportFiles, more: false })
          }}
          primary
          size="small"
        >
          Show Less
        </NewButton>
      )}
    </>
  )
}

export default SupportFiles
