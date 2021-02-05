/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { map } from 'lodash'
import moment from 'moment'
import config from 'config'
import styled from 'styled-components'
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

const ImageFiles = ({ files = [] }) => {
  const [image, setImageFiles] = useState({
    files: files[0]?.images,
    more: false,
  })

  useEffect(() => {
    if (files.length > 0) {
      setImageFiles({ files: files[0].images, more: false })
    }
  }, [files])

  const columns = [
    {
      cellRenderer: () => ({ cellData }) => (
        <Button outlined status="primary">
          {cellData}
        </Button>
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Filename ',
    },
    {
      cellRenderer: () => ({ cellData }) => cellData.replace('image/', ''),
      dataKey: 'mimeType',
      disableSort: true,
      label: 'Type',
      width: 250,
    },
    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 280,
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
      width: 900,
    },
  ]

  const groupByName = {}

  image?.files?.forEach(file => {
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
          const rowData = image?.files[props.index]
          const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.id}&category=image`

          window.location.href = link
        }}
        rowHeight="40"
      />
      {!image.more ? (
        <RightButton
          onClick={e => {
            let fileList = []

            files.forEach(fileVersion => {
              fileList = fileList.concat(fileVersion.images)
            })

            setImageFiles({ files: [...fileList], more: true })
          }}
          outlined
          status="primary"
        >
          Show all versions
        </RightButton>
      ) : (
        <RightButton
          onClick={e => {
            setImageFiles({ files: files[0].images, more: false })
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

export default ImageFiles
