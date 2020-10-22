/* eslint-disable no-unused-expressions */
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
        <StyledButton>{cellData}</StyledButton>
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
        <NewButton
          onClick={e => {
            let fileList = []
            files.forEach(fileVersion => {
              fileList = fileList.concat(fileVersion.images)
            })
            setImageFiles({ files: [...fileList], more: true })
          }}
          primary
          size="small"
        >
          Show all versions
        </NewButton>
      ) : (
        <NewButton
          onClick={e => {
            setImageFiles({ files: files[0].images, more: false })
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

export default ImageFiles
