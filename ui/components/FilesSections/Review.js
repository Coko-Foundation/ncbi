/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { FileSection } from '..'
import { getDownloadLink } from '../../common/utils'
import { name as nameCol, created as createdCol } from '../FileSection/Columns'

const Review = ({ files, selectedRows, setSelectedRows, checkboxColumn }) => {
  const columns = [nameCol, createdCol]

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
