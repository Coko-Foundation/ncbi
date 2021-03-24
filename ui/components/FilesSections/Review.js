/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import moment from 'moment'
import { FileSection, Link } from '..'
import { getDisplayName, getDownloadLink } from '../../common/utils'

const Review = ({ files, selectedRows, setSelectedRows, checkboxColumn }) => {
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

  return (
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={files}
      onRowClick={props => {
        const rowData = files[props.index]
        window.location.href = getDownloadLink(rowData.id, 'image')
      }}
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      title="Review"
    />
  )
}

export default Review
