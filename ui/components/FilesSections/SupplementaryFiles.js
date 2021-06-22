/* eslint-disable react/jsx-newline */
/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */

import React, { useEffect, useState } from 'react'
import moment from 'moment'
import { Link } from '@pubsweet/ui'
import useUploadFile from '../../common/useUploadFile'
import { ButtonGroup, Button, FileSection, Tags, FlexSpace } from '..'
import {
  getDisplayName,
  validateSuplementaryFile,
  validateFileName,
  getDownloadLink,
} from '../../common/utils'
import { ConfirmDeleteSupplementaryFile } from '../../Pages/Bookmanager/BookComponent'
import { getDataTableFiles } from './common'

const ACCEPTED_TYPES_SUPPLEMENTARY =
  '.doc,.docx,application/mswor.pdf,.ppt,.txt,.xml,.csv,.xls ,.mov,.avi,.mpg,.mpeg,.mp4,.mkv,.flv,.wmv,.zip'

const SupplementaryFiles = ({
  files = [],
  disableUploadButton,
  saveFileFn,
  isUploading,
  deleteFileMutation,
  title = 'Supplementary',
  selectedRows,
  setSelectedRows,
  checkboxColumn,
  hideButtonUpload,
  multipleUpload = true,
  versionName = 1,
  updateTagFile,
  showTags = false,
}) => {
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
      multipleUpload
        ? validateSuplementaryFile(
            uploadedfiles,
            files.map(x => x.name),
          )
        : validateFileName(
            uploadedfiles,
            (files?.length && files[0].name) || '',
          ),
  })

  const isMaxfileVersion = rowData =>
    Number(rowData.versionName) ===
    (Math.max(
      ...files.map(o =>
        rowData.parentId === o.parentId ? Number(o.versionName) : 0,
      ),
    ) || 1)

  const tagOptions = [{ label: 'book_pdf', value: 'book_pdf', color: 'red' }]
  // console.log(supplementary.files.filter(x => x.tag === 'book_pdf').length)

  const existsTag =
    supplementary.files.filter(x => x.tag === 'book_pdf').length > 0

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => {
        return (
          <>
            <ButtonGroup>
              <Link to={getDownloadLink(rowData.sourceFile?.id, 'source')}>
                {cellData}
              </Link>
            </ButtonGroup>

            {showTags && (
              <Tags
                defaultSelection={tagOptions.filter(
                  x => x.value === rowData.tag,
                )}
                onChange={selected => {
                  selected
                    ? updateTagFile({
                        fileId: rowData.bcfId,
                        tag: selected[0]?.value,
                      })
                    : updateTagFile({
                        fileId: rowData.bcfId,
                        tag: '',
                      })
                }}
                options={existsTag ? [] : tagOptions}
              />
            )}
          </>
        )
      },
      dataKey: 'name',
      disableSort: true,
      label: 'Filename',
    },

    {
      cellRenderer: () => ({ cellData }) => (
        <>
          V{versionName}.{cellData}
        </>
      ),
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
            {isMaxfileVersion(rowData) && hideButtonUpload && (
              <FlexSpace>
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

    saveFileFn({
      fileUpload: filesUpl,
      dispatch: () =>
        dispatch({
          type: 'reset',
        }),
    })
  }

  const dataTable = getDataTableFiles({ displayFiles: supplementary })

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
              multiple: multipleUpload,
              onClick: e => {
                e.stopPropagation()
                open()
              },
            })}
          >
            <input {...getInputProps({ multiple: multipleUpload })} />

            <Button disabled={disableUploadButton} icon="plus" status="primary">
              Upload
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
