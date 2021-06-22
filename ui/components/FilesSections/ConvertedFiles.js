/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import moment from 'moment'
import { FileSection, Button } from '..'
import { getDownloadLink } from '../../common/utils'
import { getDataTableFiles } from './common'
import {
  versionName as versionNameCol,
  status as statusCol,
} from '../FileSection/Columns'

const StyledLink = styled(Link)`
  min-width: 0;
  text-transform: none;
`

const ConvertedFiles = ({
  files = [],
  selectedRows,
  setSelectedRows,
  reconvertBookComponent,
  checkboxColumn,
  versionName: bcVersion,
}) => {
  const [blockLoadPrev, setblockLoadPrev] = useState(false)

  const [displayFiles, setDisplayFiles] = useState({
    files,
    more: false,
    uploading: false,
  })

  useEffect(() => {
    setDisplayFiles({
      files,
      more: displayFiles.more,
      uploading: false,
    })
  }, [files])

  const showReloadPreview = rowData =>
    files?.length !== 0 && rowData.id === files[files.length - 1].id

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <>
            <StyledLink to={getDownloadLink(rowData.id || '', 'converted')}>
              {cellData}
            </StyledLink>

            {showReloadPreview(rowData) && (
              <>
                <Button
                  disabled={
                    blockLoadPrev || rowData.status === 'loading-preview'
                  }
                  icon="eye"
                  onClick={() => {
                    reconvertBookComponent()
                    setblockLoadPrev(true)
                  }}
                  outlined
                  size="small"
                  title="Load preview"
                />

                <Button
                  disabled
                  icon="share"
                  onClick={() => {
                    // reconvertBookComponent()
                  }}
                  outlined
                  size="small"
                  title="Replace converted xml"
                />
              </>
            )}
          </>
        )
      },
      dataKey: 'name',
      disableSort: true,
      label: 'File name ',
    },
    versionNameCol(bcVersion),
    statusCol,
    {
      cellRenderer: () => ({ cellData }) => (
        <>
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
          by system [FTP]
        </>
      ),
      dataKey: 'created',
      disableSort: true,
      label: 'Uploaded ',
      width: 600,
    },
  ]

  const dataTable = getDataTableFiles({ displayFiles })

  return (
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={dataTable || []}
      more={displayFiles.more}
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      showLessFn={() =>
        setDisplayFiles({ files: displayFiles.files, more: false })
      }
      showMoreFn={() =>
        setDisplayFiles({ files: displayFiles.files, more: true })
      }
      startExpanded
      title="Converted"
    />
  )
}

export default ConvertedFiles
