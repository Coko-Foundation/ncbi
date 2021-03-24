/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { map } from 'lodash'
import moment from 'moment'
import { FileSection, Link } from '..'
import { getDisplayName, getDownloadLink } from '../../common/utils'

const Support = ({ files, selectedRows, setSelectedRows, checkboxColumn }) => {
  const [support, setSupportFiles] = useState({
    files,
    more: false,
  })

  useEffect(() => {
    if (files.length > 0) {
      setSupportFiles({ files, more: false })
    }
  }, [files])

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Link to={getDownloadLink(rowData.id)}>{cellData}</Link>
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
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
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
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={dataTable}
      more={support.more}
      onRowClick={props => {
        const rowData = support?.files[props.index]
        window.location.href = getDownloadLink(rowData.id, 'image')
      }}
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      showLessFn={() => {
        setSupportFiles({ files: support.files, more: false })
      }}
      showMoreFn={() => {
        setSupportFiles({ files: support.files, more: true })
      }}
      title="Support"
    />
  )
}

export default Support
