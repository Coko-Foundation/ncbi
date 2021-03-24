/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import { map } from 'lodash'
import moment from 'moment'
import { Button, FileSection, FlexSpace } from '..'
import {
  getDisplayName,
  getDownloadLink,
  validateSuplementaryFile,
  validateSuplementaryFileReplace,
} from '../../common/utils'
import useUploadFile from '../../common/useUploadFile'
import { ConfirmDeleteSupplementaryFile } from '../../Pages/Bookmanager/BookComponent'

const ACCEPTED_TYPES = '.jpeg,.png,.jpg'

const Images = ({
  files = [],
  disableUploadButton,
  saveFileFn,
  isUploading,
  renameFile,
  replaceFileFn,
  deleteFileMutation,
  sectionProps: { workflow, type },
  selectedRows,
  setSelectedRows,
  checkboxColumn,
}) => {
  const [image, setImageFiles] = useState({
    files,
    more: false,
  })

  const [isReplacing, setIsReplacing] = useState(false)
  const [cellId, setCellId] = useState(null)
  const canEditImages = workflow !== 'word'

  useEffect(() => {
    setImageFiles({
      files,
      more: image.more,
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
        ? validateSuplementaryFileReplace(
            uploadedfiles,
            files.map(x => x.name),
          )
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

  useEffect(() => {
    if (files.length > 0) {
      setImageFiles({ files, more: false })
    }
  }, [files])

  const columns = [
    {
      cellRenderer: () => ({ cellData }) => (
        <Button outlined status="primary">
          {cellData}
        </Button>
      ),
      dataKey: 'name',
      disableSort: true,
      label: 'Filename ',
    },
    {
      cellRenderer: () => ({ cellData }) => cellData.replace('image/', ''),
      dataKey: 'mimeType',
      disableSort: true,
      label: 'Type',
      width: 250,
    },
    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'File Version',
      width: 280,
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}
          {rowData.owner?.username && `by ${getDisplayName(rowData.owner)}`}
        </>
      ),
      dataKey: 'created',
      disableSort: true,
      label: 'Uploaded ',
      width: 900,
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
            {canEditImages && isMaxfileVersion(rowData) && (
              <FlexSpace>
                <span
                  key="upload_btn"
                  {...getRootProps({
                    className: 'dropzone',
                    accept: ACCEPTED_TYPES,
                    multiple: false,
                    onClick: e => {
                      setIsReplacing(true)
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
                  filesList={image}
                  hasMultipleVersions={hasMultipleVersions}
                  setSupplementaryFiles={setImageFiles}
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

  const groupByName = {}

  image?.files?.forEach(file => {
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
      headerRightComponent={
        canEditImages && (
          <span
            key="upload_btn"
            {...getRootProps({
              className: 'dropzone',
              accept: ACCEPTED_TYPES,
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
        )
      }
      isUploading={isUploading}
      more={image.more}
      onRowClick={props => {
        const rowData = image?.files[props.index]
        window.location.href = getDownloadLink(rowData.id, 'image')
      }}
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
      showLessFn={() => {
        setImageFiles({ files: image.files, more: false })
      }}
      showMoreFn={() => {
        setImageFiles({ files: image.files, more: true })
      }}
      title="Images"
      uploadingFiles={fileList || []}
    />
  )
}

export default Images
