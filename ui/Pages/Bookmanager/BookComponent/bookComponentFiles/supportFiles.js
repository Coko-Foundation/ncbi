/* eslint-disable no-debugger */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { map } from 'lodash'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import { TableLocalData } from '../../../../components/Datatable'
import { Button } from '../../../../components'
import { getDisplayName } from '../../../../common/utils1'

const StyledTableLocalData = styled(TableLocalData)`
  .ReactVirtualized__Table__rowColumn {
    color: #eee;
  }
`

const RightButton = styled(Button)`
  margin-left: auto;
`

const StyledLink = styled(Link)`
  text-transform: none;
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
      cellRenderer: () => ({ cellData }) => <StyledLink>{cellData}</StyledLink>,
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
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {' '}
          {moment
            .utc(cellData)
            .utcOffset(moment().utcOffset())
            .format('L LT')}{' '}
          {rowData.owner?.username && `by ${getDisplayName(rowData.owner)}`}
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
        <RightButton
          onClick={e => {
            let fileList = []

            files.forEach(fileVersion => {
              fileList = fileList.concat(fileVersion.supportFiles)
            })

            setSupportFiles({ files: [...fileList], more: true })
          }}
          outlined
          status="primary"
        >
          Show all versions
        </RightButton>
      ) : (
        <RightButton
          onClick={e => {
            setSupportFiles({ files: files[0].supportFiles, more: false })
          }}
          outlined
          status="primary"
        >
          Show Less
        </RightButton>
      )}
    </>
  )
}

export default SupportFiles
