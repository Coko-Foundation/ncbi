/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */

import React, { useEffect, useState } from 'react'
import moment from 'moment'
import { groupBy, map, cloneDeep } from 'lodash'
import useUploadFile from '../../common/useUploadFile'
import { Button, FileSection, FlexSpace } from '..'
import {
  getDisplayName,
  validateSuplementaryFile,
  validateSuplementaryFileReplace,
} from '../../common/utils'
import { ColumnRename } from '.'
import { ConfirmDeleteSupplementaryFile } from '../../Pages/Bookmanager/BookComponent'

const ACCEPTED_TYPES_SUPPLEMENTARY =
  '.doc,.docx,application/mswor.pdf,.ppt,.txt,.xml,.csv,.xls ,.mov,.avi,.mpg,.mpeg,.mp4,.mkv,.flv,.wmv,.zip'

const SupplementaryFiles = ({
  files = [],
  disableUploadButton,
  saveFileFn,
  isUploading,
  renameFile,
  replaceFileFn,
  deleteFileMutation,
  title = 'Supplementary',
  selectedRows,
  setSelectedRows,
  checkboxColumn,
  hideButtonUpload,
}) => {
  const [isReplacing, setIsReplacing] = useState(null)
  const [cellId, setCellId] = useState(null)

  const [supplementary, setSupplementaryFiles] = useState({
    files,
    more: false,
    uploading: false,
  })

  useEffect(() => {
    setSupplementaryFiles({
      files,
      more: supplementary.more,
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
      isReplacing
        ? validateSuplementaryFileReplace(uploadedfiles, isReplacing?.name)
        : validateSuplementaryFile(
            uploadedfiles,
            files.map(x => x.name),
          ),
  })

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
        <ColumnRename
          colId={rowData.id}
          colName={cellData}
          isDisabled={disableUploadButton}
          renameFn={newName => {
            renameFile({
              variables: { id: rowData.id, name: newName },
            })

            const tempFiles = cloneDeep(supplementary.files)

            const items = tempFiles.map(item => {
              if (item.id !== rowData.id) return item
              return {
                ...item,
                name: newName,
              }
            })

            setSupplementaryFiles({
              files: items,
              more: supplementary.more,
            })
          }}
        />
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
      width: 400,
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
                <span
                  key="upload_btn"
                  {...getRootProps({
                    className: 'dropzone',
                    accept: ACCEPTED_TYPES_SUPPLEMENTARY,
                    multiple: false,
                    onClick: e => {
                      setIsReplacing(rowData)
                      setCellId(cellData)
                      e.stopPropagation()
                      open()
                    },
                  })}
                >
                  <input {...getInputProps({ multiple: false })} />
                  <Button
                    disabled={disableUploadButton}
                    outlined
                    status="primary"
                  >
                    Replace
                  </Button>
                </span>
                <ConfirmDeleteSupplementaryFile
                  deleteFileMutation={deleteFileMutation}
                  disabled={disableUploadButton}
                  fileDetails={rowData}
                  filesList={supplementary}
                  hasMultipleVersions={hasMultipleVersions}
                  setSupplementaryFiles={setSupplementaryFiles}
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

  const saveuploadFileFn = () => {
    const filesUpl = fileList.map(file => ({
      data: file,
      fileSize: file.size,
    }))

    isReplacing
      ? replaceFileFn({
          fileUpload: filesUpl,
          cellId,
          thenFn: () => {
            dispatch({
              type: 'reset',
            })
          },
        })
      : saveFileFn({
          fileUpload: filesUpl,
          dispatch: () =>
            dispatch({
              type: 'reset',
            }),
        })
  }

  const groupByParentId = {}

  supplementary.files.forEach(file => {
    if (groupByParentId[file.parentId]) {
      groupByParentId[file.parentId].push(file)
    } else {
      groupByParentId[file.parentId] = [file]
    }
  })

  let dataTable = []

  map(groupByParentId, grouped => {
    grouped.sort((a, b) =>
      Number(a.versionName) < Number(b.versionName) ? 1 : -1,
    )

    dataTable = dataTable.concat(grouped)
  })

  if (!supplementary.more) {
    dataTable = Object.entries(
      groupBy(supplementary.files, item => item.parentId),
    ).map(entries =>
      entries[1].reduce((prev, current) =>
        prev.versionName > current.versionName ? prev : current,
      ),
    )
  }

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
              accept: ACCEPTED_TYPES_SUPPLEMENTARY,
              multiple: true,
              onClick: e => {
                setIsReplacing(false)
                e.stopPropagation()
                open()
              },
            })}
          >
            <input {...getInputProps({ multiple: true })} />
            <Button disabled={disableUploadButton} icon="plus" status="primary">
              Upload files
            </Button>
          </span>
        ),
      ]}
      isUploading={isUploading}
      more={supplementary.more}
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
        setSupplementaryFiles({ files: supplementary.files, more: false })
      }
      showMoreFn={() =>
        setSupplementaryFiles({ files: supplementary.files, more: true })
      }
      title={title}
      uploadingFiles={fileList || []}
    />
  )
}

export default SupplementaryFiles
