/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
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

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <>
            <StyledLink
              to={getDownloadLink(rowData?.sourceFile?.id || '', 'source')}
            >
              {cellData?.name}
            </StyledLink>
            {rowData.id === files[0].id && (
              <div>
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
              </div>
            )}
          </>
        )
      },
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'File name ',
    },
    versionNameCol,
    statusCol,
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
