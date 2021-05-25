/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import moment from 'moment'
import { FileSection, Link, FlexSpace, Button } from '..'
import {
  getDisplayName,
  getDownloadLink,
  validateSuplementaryFile,
} from '../../common/utils'
import useUploadFile from '../../common/useUploadFile'
import { ConfirmDeleteSupplementaryFile } from '../../Pages/Bookmanager/BookComponent'
import { getDataTableFiles } from './common'

const ACCEPTED_TYPES =
  '.doc,.docx,application/mswor.pdf,.ppt,.txt,.xml,.csv,.xls ,.mov,.avi,.mpg,.mpeg,.mp4,.mkv,.flv,.wmv,.zip'

const Support = ({
  files,
  selectedRows,
  setSelectedRows,
  checkboxColumn,
  hideButtonUpload,
  disableUploadButton,
  saveFileFn,
  isUploading,
  deleteFileMutation,
}) => {
  const [support, setSupportFiles] = useState({
    files,
    more: false,
  })

  useEffect(() => {
    if (files.length > 0) {
      setSupportFiles({ files, more: false })
    }
  }, [files])

  useEffect(() => {
    setSupportFiles({
      files,
      more: support.more,
      uploading: false,
    })
  }, [files])

  const {
    dispatch,
    getInputProps,
    getRootProps,
    fileList,
    open,
  } = useUploadFile({
    validationFn: uploadedfiles =>
      validateSuplementaryFile(
        uploadedfiles,
        files.map(x => x.name),
      ),
  })

  const saveuploadFileFn = () => {
    const filesUpl = fileList.map(file => ({
      data: file,
      fileSize: file.size,
    }))

    saveFileFn({
      fileUpload: filesUpl,
      dispatch: () =>
        dispatch({
          type: 'reset',
        }),
    })
  }

  const isMaxfileVersion = rowData =>
    Number(rowData.versionName) ===
    (Math.max(
      ...files.map(o =>
        rowData.parentId === o.parentId ? Number(o.versionName) : 0,
      ),
    ) || 1)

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
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        const hasMultipleVersions = () => {
          const count = files.filter(i => i.parentId === rowData.parentId)
            .length

          return count > 1
        }

        return (
          <>
            {isMaxfileVersion(rowData) && (
              <FlexSpace>
                <ConfirmDeleteSupplementaryFile
                  deleteFileMutation={deleteFileMutation}
                  disabled={disableUploadButton}
                  fileDetails={rowData}
                  filesList={support}
                  hasMultipleVersions={hasMultipleVersions}
                  setSupplementaryFiles={setSupportFiles}
                  versionName={rowData.versionName}
                />
              </FlexSpace>
            )}
          </>
        )
      },
      dataKey: 'bcfId',
      disableSort: true,
      width: 400,
    },
  ]

  const dataTable = getDataTableFiles({ displayFiles: support })

  return (
    <>
      <FileSection
        columns={[checkboxColumn].concat(columns)}
        data={dataTable || []}
        headerRightComponent={[
          hideButtonUpload && (
            <span
              key="upload_btn"
              {...getRootProps({
                className: 'dropzone',
                accept: ACCEPTED_TYPES,
                multiple: true,
                onClick: e => {
                  e.stopPropagation()
                  open()
                },
              })}
            >
              <input {...getInputProps({ multiple: true })} />
              <Button
                disabled={disableUploadButton}
                icon="plus"
                status="primary"
              >
                Upload files
              </Button>
            </span>
          ),
        ]}
        isUploading={isUploading}
        more={support.more}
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
        saveuploadFileFn={() => saveuploadFileFn()}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
        showLessFn={() =>
          setSupportFiles({ files: support.files, more: false })
        }
        showMoreFn={() => setSupportFiles({ files: support.files, more: true })}
        title="Support"
        uploadingFiles={fileList || []}
      />
    </>
  )
}

export default Support
