/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import config from 'config'
import styled from 'styled-components'
import { Link } from '@pubsweet/ui'
import useUploadFile from '../../common/useUploadFile'
import { Button, FileSection } from '..'
import { getDataTableFiles } from './common'
import {
  versionName as versionNameCol,
  created as createdCol,
  sourceFile,
  status as statusCol,
} from '../FileSection/Columns'

const ButtonWrapper = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-evenly;

  button {
    margin: 0 4px 0 4px;
  }
`

const Source = ({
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
    fileList,
    open,
  } = useUploadFile({
    validationFn: filesuploaded => filesuploaded,
  })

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

  const [blockLoadPrev, setblockLoadPrev] = useState(false)

  const columns = [
    sourceFile,
    versionNameCol,
    statusCol,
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

    createdCol,
  ]

  const dataTable = getDataTableFiles({ displayFiles })

  return (
    <FileSection
      columns={[checkboxColumn].concat(columns)}
      data={dataTable || []}
      headerRightComponent={[
        hideButtonUpload && (
          <span
            key="upload_btn"
            {...getRootProps({
              className: 'dropzone',
              accept:
                '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              multiple: true,
              onClick: e => {
                e.stopPropagation()
                open()
              },
            })}
          >
            <input {...getInputProps({ multiple: true })} />

            <Button disabled={disableUploadButton} icon="plus" status="primary">
              Upload
            </Button>
          </span>
        ),
      ]}
      isUploading={isUploading}
      more={displayFiles.more}
      removeFn={file =>
        file
          ? dispatch({
              payload: {
                name: file.name,
              },
              type: 'remove',
            })
          : dispatch({
              type: 'reset',
            })
      }
      saveuploadFileFn={() =>
        saveFileVersion({
          dispatch: dispatch({
            payload: {
              name: fileList.name,
            },
            type: 'remove',
          }),
          fileList,
          refetchQueries,
        })
      }
      selectedRows={selectedRows}
      setSelectedRows={setSelectedRows}
      showLessFn={() =>
        setDisplayFiles({ files: displayFiles.files, more: false })
      }
      showMoreFn={() =>
        setDisplayFiles({ files: displayFiles.files, more: true })
      }
      startExpanded
      title="Source"
      uploadingFiles={fileList || []}
    />
  )
}

export default Source
