/* eslint-disable react/prop-types */
import React, { useState, useEffect } from 'react'
import moment from 'moment'
import { Link } from '@pubsweet/ui'
import useUploadFile from '../../common/useUploadFile'
import { ButtonGroup, Button, FileSection, Tags } from '..'
import { getDataTableFiles } from './common'
import {
  versionName as versionNameCol,
  status as statusCol,
} from '../FileSection/Columns'
import { getDownloadLink } from '../../common/utils'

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
  versionName: bcVersion,
  updateTagFile,
  showTags = false,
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

  const sourceTagsOptions = [
    { label: 'main_xml', value: 'main_xml', color: 'green' },
  ]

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
                defaultSelection={sourceTagsOptions.filter(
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
                options={sourceTagsOptions}
              />
            )}
          </>
        )
      },
      dataKey: 'name',
      disableSort: true,
      label: 'Source ',
    },
    versionNameCol(bcVersion),
    statusCol,
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <>
          {moment.utc(cellData).utcOffset(moment().utcOffset()).format('L LT')}

          {/* {rowData?.sourceFile?.owner?.username &&
            `by ${getDisplayName(rowData.sourceFile.owner)}`} */}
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
