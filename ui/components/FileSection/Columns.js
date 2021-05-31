/* eslint-disable react/prop-types */
import React from 'react'
import moment from 'moment'
import { cloneDeep } from 'lodash'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import { getDisplayName, getDownloadLink } from '../../common/utils'
import { DeleteFileVersion } from '.'
import ColumnRename from './ColumnRename'
import { ButtonGroup, Button, Status } from '..'

const StyledLink = styled(Link)`
  min-width: 0;
  text-transform: none;
`

export const name = {
  dataKey: 'name',
  disableSort: true,
  label: 'Filename ',
}

export const versionName = {
  cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
  dataKey: 'versionName',
  disableSort: true,
  label: 'File Version',
  width: 250,
}

export const created = {
  cellRenderer: () => ({ cellData, rowData }) => (
    <>
      {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
      {rowData.owner?.username && `by ${getDisplayName(rowData.owner)}`}
    </>
  ),
  dataKey: 'created',
  disableSort: true,
  label: 'Uploaded ',
  width: 400,
}

export const updated = {
  cellRenderer: () => ({ cellData, rowData }) => (
    <>
      {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}{' '}
      {rowData.owner?.username && `by ${getDisplayName(rowData.owner)}`}
    </>
  ),
  dataKey: 'updated',
  disableSort: true,
  label: 'Uploaded ',
  width: 400,
}

export const sourceFile = {
  cellRenderer: () => ({ cellData, rowData }) => {
    return (
      <>
        <ButtonGroup>
          <StyledLink to={getDownloadLink(rowData.sourceFile?.id, 'source')}>
            {cellData?.name}
          </StyledLink>
        </ButtonGroup>
      </>
    )
  },
  dataKey: 'sourceFile',
  disableSort: true,
  label: 'Source ',
}

export const status = {
  cellRenderer: () => ({ cellData, rowData }) => (
    <Status
      //   locked={files[0]?.id !== rowData.id}
      status={cellData}
      type="file"
    />
  ),
  dataKey: 'status',
  disableSort: true,
  label: 'Status',
  width: 450,
}

const isMaxfileVersion = (rowData, files) =>
  Number(rowData.versionName) ===
  (Math.max(
    ...files.map(o =>
      rowData.parentId === o.parentId ? Number(o.versionName) : 0,
    ),
  ) || 1)

export const deleteFile = ({
  files,
  //   isMaxfileVersion,
  deleteFileMutation,
  disableUploadButton,
  section,
  setSection,
}) => ({
  cellRenderer: () => ({ rowData }) => {
    const hasMultipleVersions = () => {
      const count = files.filter(i => i.parentId === rowData.parentId).length

      return count > 1
    }

    return (
      <>
        {isMaxfileVersion(rowData, files) && (
          <>
            <DeleteFileVersion
              deleteFileMutation={deleteFileMutation}
              disabled={disableUploadButton}
              fileDetails={rowData}
              filesList={section}
              hasMultipleVersions={hasMultipleVersions}
              setSection={setSection}
              versionName={rowData.versionName}
            />
          </>
        )}
      </>
    )
  },
  dataKey: 'bcfId',
  disableSort: true,
  width: 400,
})

export const rename = ({
  disableUploadButton,
  renameFile,
  section,
  setSection,
}) => ({
  cellRenderer: () => ({ cellData, rowData }) => (
    <ColumnRename
      colId={rowData.id}
      colName={cellData}
      isDisabled={disableUploadButton}
      renameFn={newName => {
        renameFile({
          variables: { id: rowData.id, name: newName },
        })

        const tempFiles = cloneDeep(section.files)

        const items = tempFiles.map(item => {
          if (item.id !== rowData.id) return item
          return {
            ...item,
            name: newName,
          }
        })

        setSection({
          files: items,
          more: section.more,
        })
      }}
    />
  ),
  dataKey: 'name',
  disableSort: true,
  label: 'Filename ',
})

export const converted = ({ files, reconvertBookComponent }) => {
  return {
    cellRenderer: () => ({ cellData, rowData, blockLoadPrev }) => {
      return (
        <>
          <StyledLink to={getDownloadLink(rowData.sourceFile.id, 'source')}>
            {cellData?.name}
          </StyledLink>
          {rowData.id === files[0].id && (
            <div>
              <Button
                disabled={blockLoadPrev || rowData.status === 'loading-preview'}
                icon="eye"
                onClick={() => {
                  reconvertBookComponent()
                  //   setblockLoadPrev(true)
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
  }
}
