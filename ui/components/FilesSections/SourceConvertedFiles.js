/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import config from 'config'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import useUploadFile from '../../common/useUploadFile'
import { Status, Button, ButtonGroup, FileSection } from '..'
import {
  getDisplayName,
  getDownloadLink,
  validateFileName,
  getLongDate,
} from '../../common/utils'

const StyledLink = styled(Link)`
  min-width: 0;
  text-transform: none;
`

const ButtonWrapper = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-evenly;

  button {
    margin: 0 4px 0 4px;
  }
`

const SourceConvertedFiles = ({
  files = [],
  disableUploadButton,
  saveFileVersion,
  refetchQueries,
  isUploading,
  reconvertBookComponent,
  sectionProps: { workflow, type },
  selectedRows,
  setSelectedRows,
  checkboxColumn,
  hideButtonUpload,
}) => {
  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList: [fileVersion],
    open,
  } = useUploadFile({
    validationFn: filesuploaded =>
      validateFileName(filesuploaded, files[0]?.sourceFile.name),
  })

  const [blockLoadPrev, setblockLoadPrev] = useState(false)

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <>
            <ButtonGroup>
              <StyledLink to={getDownloadLink(rowData.sourceFile.id, 'source')}>
                {cellData?.name}
              </StyledLink>
            </ButtonGroup>
          </>
        )
      },
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Source ',
    },

    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 350,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <Status
          locked={files[0]?.id !== rowData.id}
          status={cellData}
          type="file"
        />
      ),
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 450,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        if (!rowData.convertedFile) return '-'
        const link = `${config['pubsweet-client'].baseUrl}/downloadFileVersion?id=${rowData.convertedFile.id}&category=converted`
        return (
          <ButtonWrapper>
            <div>
              <Link to={link}>{cellData?.name}</Link>
            </div>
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
                  size="small"
                  status="primary"
                  title="Load preview"
                />
                <Button
                  disabled
                  icon="share"
                  onClick={() => {
                    // reconvertBookComponent()
                  }}
                  size="small"
                  status="primary"
                  title="Replace converted xml"
                />
              </div>
            )}
          </ButtonWrapper>
        )
      },
      dataKey: 'convertedFile',
      disableSort: true,
      label: 'Converted ',
      width: 800,
    },

    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {getLongDate(cellData)}{' '}
          {rowData.sourceFile.owner?.username &&
            `by ${getDisplayName(rowData.sourceFile.owner)}`}
        </>
      ),
      dataKey: 'updated',
      disableSort: true,
      label: 'Uploaded ',
      width: 1150,
    },
  ]

  if (workflow === 'pdf')
    columns.splice(1, 0, {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <StyledLink to={getDownloadLink(rowData.sourceFile.id, 'source')}>
            {cellData?.name}
          </StyledLink>
        )
      },
      dataKey: 'sourceFile',
      disableSort: true,
      label: 'Vendor PDF',
      width: 350,
    })

  return (
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={files || []}
      headerRightComponent={[
        hideButtonUpload && (
          <span
            key="upload_btn"
            {...getRootProps({
              className: 'dropzone',
              accept:
                '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              multiple: false,
              onClick: e => {
                e.stopPropagation()
                open()
              },
            })}
          >
            <input {...getInputProps({ multiple: false })} />
            <Button disabled={disableUploadButton} icon="plus" status="primary">
              Upload source file version
            </Button>
          </span>
        ),
      ]}
      isUploading={isUploading}
      removeFn={() =>
        dispatch({
          payload: {
            name: fileVersion.name,
          },
          type: 'remove',
        })
      }
      saveuploadFileFn={() =>
        saveFileVersion({
          dispatch: dispatch({
            payload: {
              name: fileVersion.name,
            },
            type: 'remove',
          }),
          fileVersion,
          refetchQueries,
        })
      }
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      startExpanded
      title={type}
      uploadingFiles={(fileVersion && [fileVersion]) || []}
    />
  )
}

export default SourceConvertedFiles
